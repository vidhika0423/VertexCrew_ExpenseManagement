from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class CompanyCreate(BaseModel):
    name: str
    country: Optional[str] = None
    currency: Optional[str] = "USD"

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Optional[str] = "employee"
    manager_id: Optional[int] = None

class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    company_name: str
    country: Optional[str] = None
    currency: Optional[str] = "USD"

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    company_id: Optional[int]
    manager_id: Optional[int]
    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    role: Optional[str] = None
    manager_id: Optional[int] = None

class ExpenseCreate(BaseModel):
    amount: float
    currency: Optional[str] = "USD"
    category: Optional[str] = None
    description: Optional[str] = None
    date: Optional[datetime] = None

class ExpenseOut(BaseModel):
    id: int
    employee_id: int
    amount: float
    currency: str
    category: Optional[str]
    description: Optional[str]
    status: str
    created_at: datetime
    class Config:
        from_attributes = True

class ApprovalRuleCreate(BaseModel):
    name: str
    rule_type: str  # amount_threshold, category, manager_chain, percentage
    conditions: Optional[dict] = None
    approvers: List[dict]  # List of approver configurations
    is_active: bool = True

class ApprovalRuleOut(BaseModel):
    id: int
    company_id: int
    name: str
    rule_type: str
    conditions: Optional[dict]
    approvers: List[dict]
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True
