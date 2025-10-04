from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import database, models, schemas, auth
from ..crud import get_user_by_email

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/signup", response_model=schemas.UserOut)
def signup(payload: schemas.SignupRequest, db: Session = Depends(database.get_db)):
    # ensure email not used
    if get_user_by_email(db, payload.email):
        raise HTTPException(400, "Email already registered")
    # create company
    comp = models.Company(name=payload.company_name, country=payload.country, currency=payload.currency)
    db.add(comp); db.commit(); db.refresh(comp)
    # create admin user from payload (assume caller sets role admin)
    hashed = auth.get_password_hash(payload.password)
    user = models.User(
        name=payload.name,
        email=payload.email,
        password_hash=hashed,
        role="admin",
        company_id=comp.id
    )
    db.add(user); db.commit(); db.refresh(user)
    return user

from fastapi.security import OAuth2PasswordRequestForm
from fastapi import Form

@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = get_user_by_email(db, form_data.username)
    if not user or not auth.verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    token = auth.create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}
