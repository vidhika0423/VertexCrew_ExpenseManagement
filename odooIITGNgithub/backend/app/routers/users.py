from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import database, models, schemas, auth
from ..crud import get_user_by_email

router = APIRouter(prefix="/users", tags=["users"])

@router.post("/", response_model=schemas.UserOut)
def create_user(payload: schemas.UserCreate, db: Session = Depends(database.get_db),
                admin: models.User = Depends(auth.require_role("admin"))):
    if get_user_by_email(db, payload.email):
        raise HTTPException(400, "Email already registered")
    hashed = auth.get_password_hash(payload.password)
    user = models.User(
        name=payload.name,
        email=payload.email,
        password_hash=hashed,
        role=payload.role,
        manager_id=payload.manager_id,
        company_id=admin.company_id
    )
    db.add(user); db.commit(); db.refresh(user)
    return user

@router.get("/", response_model=List[schemas.UserOut])
def list_users(db: Session = Depends(database.get_db),
               current_user: models.User = Depends(auth.get_current_user)):
    # Only admins can see all users, others see only their company
    if current_user.role == "admin":
        users = db.query(models.User).filter(models.User.company_id == current_user.company_id).all()
    else:
        users = [current_user]
    return users

@router.get("/me", response_model=schemas.UserOut)
def me(user: models.User = Depends(auth.get_current_user)):
    return user

@router.put("/{user_id}", response_model=schemas.UserOut)
def update_user(user_id: int, payload: schemas.UserCreate, db: Session = Depends(database.get_db),
                admin: models.User = Depends(auth.require_role("admin"))):
    user = db.query(models.User).filter(models.User.id == user_id, models.User.company_id == admin.company_id).first()
    if not user:
        raise HTTPException(404, "User not found")
    
    # Update user fields
    user.name = payload.name
    user.email = payload.email
    user.role = payload.role
    user.manager_id = payload.manager_id
    
    # Update password if provided
    if payload.password:
        user.password_hash = auth.get_password_hash(payload.password)
    
    db.commit(); db.refresh(user)
    return user

@router.delete("/{user_id}")
def delete_user(user_id: int, db: Session = Depends(database.get_db),
                admin: models.User = Depends(auth.require_role("admin"))):
    user = db.query(models.User).filter(models.User.id == user_id, models.User.company_id == admin.company_id).first()
    if not user:
        raise HTTPException(404, "User not found")
    if user.id == admin.id:
        raise HTTPException(400, "Cannot delete yourself")
    
    db.delete(user); db.commit()
    return {"message": "User deleted successfully"}
