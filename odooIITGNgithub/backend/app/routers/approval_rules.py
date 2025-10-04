from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import database, models, schemas, auth

router = APIRouter(prefix="/approval-rules", tags=["approval-rules"])

@router.post("/", response_model=schemas.ApprovalRuleOut)
def create_approval_rule(payload: schemas.ApprovalRuleCreate, db: Session = Depends(database.get_db),
                        admin: models.User = Depends(auth.require_role("admin"))):
    rule = models.ApprovalRule(
        company_id=admin.company_id,
        name=payload.name,
        rule_type=payload.rule_type,
        conditions=payload.conditions,
        approvers=payload.approvers,
        is_active="true" if payload.is_active else "false"
    )
    db.add(rule)
    db.commit()
    db.refresh(rule)
    return rule

@router.get("/", response_model=List[schemas.ApprovalRuleOut])
def list_approval_rules(db: Session = Depends(database.get_db),
                       current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(403, "Only admins can view approval rules")
    
    rules = db.query(models.ApprovalRule).filter(
        models.ApprovalRule.company_id == current_user.company_id
    ).all()
    return rules

@router.get("/{rule_id}", response_model=schemas.ApprovalRuleOut)
def get_approval_rule(rule_id: int, db: Session = Depends(database.get_db),
                     current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(403, "Only admins can view approval rules")
    
    rule = db.query(models.ApprovalRule).filter(
        models.ApprovalRule.id == rule_id,
        models.ApprovalRule.company_id == current_user.company_id
    ).first()
    
    if not rule:
        raise HTTPException(404, "Approval rule not found")
    
    return rule

@router.put("/{rule_id}", response_model=schemas.ApprovalRuleOut)
def update_approval_rule(rule_id: int, payload: schemas.ApprovalRuleCreate, 
                        db: Session = Depends(database.get_db),
                        admin: models.User = Depends(auth.require_role("admin"))):
    rule = db.query(models.ApprovalRule).filter(
        models.ApprovalRule.id == rule_id,
        models.ApprovalRule.company_id == admin.company_id
    ).first()
    
    if not rule:
        raise HTTPException(404, "Approval rule not found")
    
    rule.name = payload.name
    rule.rule_type = payload.rule_type
    rule.conditions = payload.conditions
    rule.approvers = payload.approvers
    rule.is_active = "true" if payload.is_active else "false"
    
    db.commit()
    db.refresh(rule)
    return rule

@router.delete("/{rule_id}")
def delete_approval_rule(rule_id: int, db: Session = Depends(database.get_db),
                       admin: models.User = Depends(auth.require_role("admin"))):
    rule = db.query(models.ApprovalRule).filter(
        models.ApprovalRule.id == rule_id,
        models.ApprovalRule.company_id == admin.company_id
    ).first()
    
    if not rule:
        raise HTTPException(404, "Approval rule not found")
    
    db.delete(rule)
    db.commit()
    return {"message": "Approval rule deleted successfully"}

@router.post("/{rule_id}/toggle")
def toggle_approval_rule(rule_id: int, db: Session = Depends(database.get_db),
                        admin: models.User = Depends(auth.require_role("admin"))):
    rule = db.query(models.ApprovalRule).filter(
        models.ApprovalRule.id == rule_id,
        models.ApprovalRule.company_id == admin.company_id
    ).first()
    
    if not rule:
        raise HTTPException(404, "Approval rule not found")
    
    rule.is_active = "false" if rule.is_active == "true" else "true"
    db.commit()
    return {"message": f"Rule {'activated' if rule.is_active == 'true' else 'deactivated'} successfully"}
