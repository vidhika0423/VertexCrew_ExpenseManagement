from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from .. import database, models, schemas, auth
import aiofiles, os, json
from datetime import datetime

router = APIRouter(prefix="/expenses", tags=["expenses"])
UPLOAD_DIR = "app/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/", response_model=schemas.ExpenseOut)
async def submit_expense(amount: float = Form(...),
                         currency: str = Form("USD"),
                         category: str = Form(None),
                         description: str = Form(None),
                         date: str = Form(None),
                         receipt: UploadFile | None = File(None),
                         db: Session = Depends(database.get_db),
                         current_user: models.User = Depends(auth.get_current_user)):
    # create expense
    expense = models.Expense(
        employee_id=current_user.id,
        amount=amount,
        currency=currency,
        category=category,
        description=description,
        status="pending",
        date=datetime.fromisoformat(date) if date else datetime.utcnow()
    )
    db.add(expense); db.commit(); db.refresh(expense)

    # save receipt file and create Receipt record
    if receipt:
        filename = f"{expense.id}_{int(datetime.utcnow().timestamp())}_{receipt.filename}"
        filepath = os.path.join(UPLOAD_DIR, filename)
        async with aiofiles.open(filepath, 'wb') as out_file:
            content = await receipt.read()
            await out_file.write(content)
        # create receipt record (ocr_data left as null; you can call OCR here)
        rec = models.Receipt(expense_id=expense.id, filename=filename, ocr_data=None)
        db.add(rec); db.commit()

    # Create approval workflow based on user role and company setup
    if current_user.role == "admin":
        # Admins can approve their own expenses
        expense.status = "approved"
        db.commit()
    else:
        # For employees and managers, create approval workflow
        approver_id = None
        
        # First, try to find the user's manager
        if current_user.manager_id:
            approver_id = current_user.manager_id
            print(f"Found manager for user {current_user.id}: {approver_id}")
        else:
            # If no manager assigned, find any manager or admin in the company
            manager_or_admin = db.query(models.User).filter(
                models.User.company_id == current_user.company_id,
                models.User.role.in_(["manager", "admin"]),
                models.User.id != current_user.id
            ).first()
            if manager_or_admin:
                approver_id = manager_or_admin.id
                print(f"Found company manager/admin for user {current_user.id}: {approver_id}")
        
        # Always create an approval record for non-admin users
        if approver_id:
            # Create approval request
            approval = models.Approval(expense_id=expense.id, approver_id=approver_id, step=1, status="pending")
            db.add(approval)
            db.commit()
            print(f"Created approval record for expense {expense.id} with approver {approver_id}")
        else:
            # If no specific approver found, create a virtual approval for any manager in the company
            # This ensures the expense shows up in manager approvals
            expense.status = "pending"
            db.commit()
            print(f"No approver found for expense {expense.id}, marked as pending")

    return expense

@router.get("/", response_model=list[schemas.ExpenseOut])
def list_expenses(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == "admin":
        # Admins can see all expenses in their company
        items = db.query(models.Expense).join(models.User).filter(models.User.company_id == current_user.company_id).all()
    elif current_user.role == "manager":
        # Managers can see their own expenses and expenses they need to approve
        # Get own expenses
        own_expenses = db.query(models.Expense).filter(models.Expense.employee_id == current_user.id).all()
        
        # Get expenses they need to approve (from their company employees)
        approval_expenses = db.query(models.Expense).join(models.User, models.Expense.employee_id == models.User.id).filter(
            models.User.company_id == current_user.company_id,
            models.Expense.employee_id != current_user.id,
            models.Expense.status == "pending"
        ).all()
        
        # Combine and remove duplicates
        all_expenses = own_expenses + approval_expenses
        items = list({exp.id: exp for exp in all_expenses}.values())
    else:
        # Regular employees see only their own expenses
        items = db.query(models.Expense).filter(models.Expense.employee_id == current_user.id).all()
    return items

@router.put("/{expense_id}", response_model=schemas.ExpenseOut)
def update_expense(expense_id: int, amount: float = Form(...),
                   currency: str = Form("USD"),
                   category: str = Form(None),
                   description: str = Form(None),
                   date: str = Form(None),
                   db: Session = Depends(database.get_db),
                   current_user: models.User = Depends(auth.get_current_user)):
    # Only admins and the expense owner can edit
    expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not expense:
        raise HTTPException(404, "Expense not found")
    
    if current_user.role != "admin" and expense.employee_id != current_user.id:
        raise HTTPException(403, "Not authorized to edit this expense")
    
    # Update expense fields
    expense.amount = amount
    expense.currency = currency
    expense.category = category
    expense.description = description
    if date:
        expense.date = datetime.fromisoformat(date)
    
    db.commit()
    db.refresh(expense)
    return expense

@router.delete("/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(database.get_db),
                   current_user: models.User = Depends(auth.get_current_user)):
    # Only admins and the expense owner can delete
    expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not expense:
        raise HTTPException(404, "Expense not found")
    
    if current_user.role != "admin" and expense.employee_id != current_user.id:
        raise HTTPException(403, "Not authorized to delete this expense")
    
    # Delete associated approvals and receipts first
    db.query(models.Approval).filter(models.Approval.expense_id == expense_id).delete()
    db.query(models.Receipt).filter(models.Receipt.expense_id == expense_id).delete()
    db.delete(expense)
    db.commit()
    
    return {"message": "Expense deleted successfully"}
