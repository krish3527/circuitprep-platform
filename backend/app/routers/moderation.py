import uuid
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, record_audit, require_roles
from app.db.models import CircuitDiagram, ContentFlag, Question, StudyMaterial, User
from app.db.session import get_db
from app.schemas.schemas import ContentFlagCreate

router = APIRouter(prefix="/content-flags", tags=["Content Moderation"])


class ModerationDecision(BaseModel):
    action: Literal["approve", "unpublish", "remove", "resolve", "dismiss"]
    reviewNotes: str = ""


@router.get("")
def list_content_flags(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["faculty", "admin"])),
):
    rows = db.query(ContentFlag).order_by(ContentFlag.created_at.desc()).all()
    return [
        {
            "id": f.id,
            "resourceType": f.resource_type,
            "contentType": f.resource_type,
            "resourceId": f.resource_id,
            "title": f.title or f"Item {f.resource_id}",
            "description": f.description or "",
            "subjectSession": f.subject_session or "ECA",
            "submittedBy": f.submitted_by or "—",
            "reason": f.reason,
            "flagReason": f.reason,
            "reviewNotes": f.review_notes or "",
            "status": f.status,
            "createdAt": f.created_at.isoformat(),
        }
        for f in rows
    ]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_content_flag(
    payload: ContentFlagCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    flag = ContentFlag(
        id=f"flg-{uuid.uuid4().hex[:10]}",
        resource_type=payload.resource_type,
        resource_id=payload.resource_id,
        reason=payload.reason.strip(),
        reported_by=current_user.id,
        status="open",
    )
    db.add(flag)
    record_audit(
        db,
        actor=current_user,
        action="CONTENT_FLAGGED",
        resource_type=payload.resource_type,
        resource_id=payload.resource_id,
        details=payload.reason.strip(),
    )
    db.commit()
    db.refresh(flag)
    return {
        "id": flag.id,
        "resourceType": flag.resource_type,
        "resourceId": flag.resource_id,
        "reason": flag.reason,
        "status": flag.status,
    }


@router.post("/{flag_id}/moderate")
def moderate_flag(
    flag_id: str,
    decision: ModerationDecision,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    flag = db.query(ContentFlag).filter(ContentFlag.id == flag_id).first()
    if not flag:
        raise HTTPException(status_code=404, detail="Content flag not found.")

    if flag.resource_type == "question":
        q = db.query(Question).filter(Question.id == flag.resource_id).first()
        if q:
            if decision.action == "approve":
                q.status = "published"
            elif decision.action == "unpublish":
                q.status = "draft"
            elif decision.action == "remove":
                db.delete(q)
    elif decision.action == "remove":
        if flag.resource_type == "material":
            m = db.query(StudyMaterial).filter(StudyMaterial.id == flag.resource_id).first()
            if m:
                db.delete(m)
        elif flag.resource_type == "diagram":
            d = db.query(CircuitDiagram).filter(CircuitDiagram.id == flag.resource_id).first()
            if d:
                db.delete(d)

    flag.status = "dismissed" if decision.action == "dismiss" else "resolved"
    flag.review_notes = decision.reviewNotes
    flag.resolved_by = admin.id

    record_audit(
        db,
        actor=admin,
        action=f"CONTENT_MODERATION_{decision.action.upper()}",
        resource_type=flag.resource_type,
        resource_id=flag.resource_id,
        details=f"Flag {flag.id} handled with action={decision.action}",
    )
    db.commit()
    return {"id": flag.id, "status": flag.status, "action": decision.action}
