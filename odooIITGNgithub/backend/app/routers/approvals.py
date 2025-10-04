from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import database, models, auth
from datetime import datetime

router = APIRouter(prefix="/approvals", tags=["approvals"])

@router.get("/pending")
def get_pending(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    result = []
    print(f"Getting pending approvals for user {current_user.id} with role {current_user.role}")
    
    if current_user.role == "admin":
        # Admins can see ALL pending approvals in their company
        # First, get explicit approval requests
        pending_approvals = db.query(models.Approval).join(models.Expense).join(models.User).filter(
            models.User.company_id == current_user.company_id,
            models.Approval.status == "pending"
        ).all()
        
        # Also get expenses that are pending but have no approval records (orphaned expenses)
        orphaned_expenses = db.query(models.Expense).join(models.User, models.Expense.employee_id == models.User.id).filter(
            models.User.company_id == current_user.company_id,
            models.Expense.status == "pending"
        ).all()
        
        # Process explicit approvals
        for p in pending_approvals:
            exp = db.query(models.Expense).filter(models.Expense.id == p.expense_id).first()
            employee = db.query(models.User).filter(models.User.id == exp.employee_id).first()
            result.append({
                "approval_id": p.id,
                "expense": exp,
                "employee": {
                    "id": employee.id,
                    "name": employee.name,
                    "email": employee.email
                },
                "step": p.step
            })
        
        # Process orphaned expenses (create virtual approval records for them)
        for exp in orphaned_expenses:
            # Check if this expense already has an approval record
            existing_approval = db.query(models.Approval).filter(models.Approval.expense_id == exp.id).first()
            if not existing_approval:
                employee = db.query(models.User).filter(models.User.id == exp.employee_id).first()
                result.append({
                    "approval_id": f"virtual_{exp.id}",  # Virtual approval ID
                    "expense": exp,
                    "employee": {
                        "id": employee.id,
                        "name": employee.name,
                        "email": employee.email
                    },
                    "step": 1
                })
    else:
        # Managers see approvals assigned to them AND all pending expenses from their company employees
        # First, get explicit approvals assigned to this manager
        pending = db.query(models.Approval).filter(
            models.Approval.approver_id == current_user.id, 
            models.Approval.status == "pending"
        ).all()
        
        for p in pending:
            exp = db.query(models.Expense).filter(models.Expense.id == p.expense_id).first()
            employee = db.query(models.User).filter(models.User.id == exp.employee_id).first()
            result.append({
                "approval_id": p.id,
                "expense": exp,
                "employee": {
                    "id": employee.id,
                    "name": employee.name,
                    "email": employee.email
                },
                "step": p.step
            })
        
        # Also get all pending expenses from employees in the same company (for managers)
        if current_user.role == "manager":
            company_expenses = db.query(models.Expense).join(models.User, models.Expense.employee_id == models.User.id).filter(
                models.User.company_id == current_user.company_id,
                models.Expense.status == "pending",
                models.Expense.employee_id != current_user.id  # Don't show manager's own expenses
            ).all()
            
            print(f"Manager found {len(company_expenses)} company expenses to review")
            
            for exp in company_expenses:
                # Check if this expense already has an approval record
                existing_approval = db.query(models.Approval).filter(models.Approval.expense_id == exp.id).first()
                if not existing_approval:
                    employee = db.query(models.User).filter(models.User.id == exp.employee_id).first()
                    result.append({
                        "approval_id": f"virtual_{exp.id}",  # Virtual approval ID
                        "expense": exp,
                        "employee": {
                            "id": employee.id,
                            "name": employee.name,
                            "email": employee.email
                        },
                        "step": 1
                    })
                    print(f"Added virtual approval for expense {exp.id} from employee {employee.name}")
    
    print(f"Returning {len(result)} pending approvals")
    return result

@router.post("/{approval_id}/decide")
def decide(approval_id: str, action: str, comment: str | None = None, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Handle virtual approval IDs (for orphaned expenses)
    if approval_id.startswith("virtual_"):
        expense_id = int(approval_id.split("_")[1])
        expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
        if not expense:
            raise HTTPException(404, "expense not found")
        
        # Check authorization: only admins from the same company can handle virtual approvals
        employee = db.query(models.User).filter(models.User.id == expense.employee_id).first()
        if not (current_user.role == "admin" and employee.company_id == current_user.company_id):
            raise HTTPException(403, "not allowed")
        
        if action not in ("approve", "reject"):
            raise HTTPException(400, "invalid action")
        
        # Update expense status directly
        expense.status = "approved" if action == "approve" else "rejected"
        db.commit()
        
        return {"ok": True}
    
    # Handle regular approval IDs
    try:
        approval_id_int = int(approval_id)
    except ValueError:
        raise HTTPException(400, "invalid approval ID")
    
    approval = db.query(models.Approval).filter(models.Approval.id == approval_id_int).first()
    if not approval:
        raise HTTPException(404, "approval not found")
    
    # Check authorization: either the assigned approver OR an admin from the same company
    expense = db.query(models.Expense).filter(models.Expense.id == approval.expense_id).first()
    employee = db.query(models.User).filter(models.User.id == expense.employee_id).first()
    
    is_authorized = (
        approval.approver_id == current_user.id or  # Original approver
        (current_user.role == "admin" and employee.company_id == current_user.company_id)  # Admin from same company
    )
    
    if not is_authorized:
        raise HTTPException(403, "not allowed")
    if action not in ("approve", "reject"):
        raise HTTPException(400, "invalid action")

    approval.status = "approved" if action == "approve" else "rejected"
    approval.comment = comment
    approval.decided_at = datetime.utcnow()
    db.commit()

    # on approve -> decide next step
    if approval.status == "approved":
        # for MVP: look if other approvals for this expense exist at next step (not implemented)
        # mark expense approved for now
        exp = db.query(models.Expense).filter(models.Expense.id == approval.expense_id).first()
        exp.status = "approved"
        db.commit()
    else:
        exp = db.query(models.Expense).filter(models.Expense.id == approval.expense_id).first()
        exp.status = "rejected"
        db.commit()

    return {"ok": True}
