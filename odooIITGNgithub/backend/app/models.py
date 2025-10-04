from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Float, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class Company(Base):
    __tablename__ = "companies"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    country = Column(String, nullable=True)
    currency = Column(String, default="USD")
    users = relationship("User", back_populates="company")

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="employee")  # admin, manager, employee
    manager_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    company_id = Column(Integer, ForeignKey("companies.id"))
    company = relationship("Company", back_populates="users")
    manager = relationship("User", remote_side=[id], uselist=False)

class Expense(Base):
    __tablename__ = "expenses"
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("users.id"))
    amount = Column(Float, nullable=False)
    currency = Column(String, default="USD")
    category = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    date = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="draft")  # draft, pending, approved, rejected
    created_at = Column(DateTime, default=datetime.utcnow)
    receipts = relationship("Receipt", back_populates="expense")
    approvals = relationship("Approval", back_populates="expense")

class Receipt(Base):
    __tablename__ = "receipts"
    id = Column(Integer, primary_key=True, index=True)
    expense_id = Column(Integer, ForeignKey("expenses.id"))
    filename = Column(String)
    ocr_data = Column(JSON, nullable=True)
    expense = relationship("Expense", back_populates="receipts")

class Approval(Base):
    __tablename__ = "approvals"
    id = Column(Integer, primary_key=True, index=True)
    expense_id = Column(Integer, ForeignKey("expenses.id"))
    approver_id = Column(Integer, ForeignKey("users.id"))
    step = Column(Integer, default=1)
    status = Column(String, default="pending")  # pending, approved, rejected
    comment = Column(Text, nullable=True)
    decided_at = Column(DateTime, nullable=True)
    expense = relationship("Expense", back_populates="approvals")

class ApprovalRule(Base):
    __tablename__ = "approval_rules"
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"))
    name = Column(String, nullable=False)
    rule_type = Column(String, nullable=False)  # amount_threshold, category, manager_chain, percentage
    conditions = Column(JSON, nullable=True)  # Store rule conditions as JSON
    approvers = Column(JSON, nullable=False)  # Store approver sequence as JSON
    is_active = Column(String, default="true")
    created_at = Column(DateTime, default=datetime.utcnow)
    company = relationship("Company")