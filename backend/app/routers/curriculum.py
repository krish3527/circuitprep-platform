import uuid
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.deps import record_audit, require_roles
from app.db.models import Activity, Formula, PracticeSession, Subject, User
from app.db.session import get_db
from app.schemas.schemas import (
    ActivityCreate,
    ActivityOut,
    ActivityUpdate,
    FormulaCreate,
    SessionCreate,
    SessionOut,
    SubjectCreate,
    SubjectOut,
)

router = APIRouter(tags=["Curriculum"])


def _session_out(s: PracticeSession) -> dict:
    return {
        "id": s.id,
        "code": s.code,
        "subjectId": s.subject_id,
        "title": s.title,
        "description": s.description,
        "order": s.order,
        "status": s.status,
    }


def _activity_out(a: Activity) -> dict:
    return {
        "id": a.id,
        "code": a.code or "",
        "sessionId": a.session_id,
        "title": a.title,
        "description": a.description or "",
        "conceptIntro": a.concept_intro,
        "objectives": a.objectives or [],
        "formulas": a.formulas or [],
        "resources": a.resources or [],
        "order": a.order,
        "status": a.status,
    }


# ---------------- Subjects ----------------
@router.get("/subjects", response_model=List[SubjectOut])
def list_subjects(db: Session = Depends(get_db)):
    return db.query(Subject).order_by(Subject.code.asc()).all()


@router.post("/subjects", response_model=SubjectOut, status_code=status.HTTP_201_CREATED)
def create_subject(
    payload: SubjectCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    code = payload.code.strip().upper()
    if db.query(Subject).filter(Subject.code == code).first():
        raise HTTPException(status_code=409, detail=f"Subject code '{code}' already exists.")

    subj = Subject(
        id=f"sub-{code.lower()}-{uuid.uuid4().hex[:6]}",
        code=code,
        name=payload.name.strip(),
        department=payload.department.strip(),
        description=payload.description.strip(),
        status=payload.status,
    )
    db.add(subj)
    record_audit(
        db,
        actor=actor,
        action="SUBJECT_CREATED",
        resource_type="subject",
        resource_id=subj.id,
        details=f"Created subject {subj.code} - {subj.name}",
    )
    db.commit()
    db.refresh(subj)
    return subj


# ---------------- Sessions ----------------
@router.get("/sessions", response_model=List[SessionOut])
def list_sessions(
    subject_id: Optional[str] = Query(default=None, alias="subjectId"),
    db: Session = Depends(get_db),
):
    q = db.query(PracticeSession)
    if subject_id:
        q = q.filter(PracticeSession.subject_id == subject_id)
    rows = q.order_by(PracticeSession.order.asc()).all()
    return [_session_out(r) for r in rows]


@router.post("/sessions", response_model=SessionOut, status_code=status.HTTP_201_CREATED)
def create_session(
    payload: SessionCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    subj = db.query(Subject).filter(Subject.id == payload.subject_id).first()
    if not subj:
        raise HTTPException(status_code=404, detail="Referenced subject not found.")

    ses = PracticeSession(
        id=f"ses-{uuid.uuid4().hex[:8]}",
        code=payload.code.strip(),
        subject_id=payload.subject_id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        order=payload.order,
        status=payload.status,
    )
    db.add(ses)
    record_audit(
        db,
        actor=actor,
        action="SESSION_CREATED",
        resource_type="session",
        resource_id=ses.id,
        details=f"Created session {ses.code} - {ses.title}",
    )
    db.commit()
    db.refresh(ses)
    return _session_out(ses)


# ---------------- Activities ----------------
@router.get("/activities", response_model=List[ActivityOut])
def list_activities(
    session_id: Optional[str] = Query(default=None, alias="sessionId"),
    include_drafts: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    q = db.query(Activity)
    if session_id:
        q = q.filter(Activity.session_id == session_id)
    if not include_drafts:
        q = q.filter(Activity.status == "published")
    rows = q.order_by(Activity.order.asc()).all()
    return [_activity_out(r) for r in rows]


@router.get("/activities/{activity_id}", response_model=ActivityOut)
def get_activity(activity_id: str, db: Session = Depends(get_db)):
    act = db.query(Activity).filter(Activity.id == activity_id).first()
    if not act:
        raise HTTPException(status_code=404, detail="Activity not found.")
    return _activity_out(act)


@router.post("/activities", response_model=ActivityOut, status_code=status.HTTP_201_CREATED)
def create_activity(
    payload: ActivityCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    ses = db.query(PracticeSession).filter(PracticeSession.id == payload.session_id).first()
    if not ses:
        raise HTTPException(status_code=404, detail="Referenced practice session not found.")

    count = db.query(Activity).count()
    act = Activity(
        id=f"act-{uuid.uuid4().hex[:8]}",
        code=payload.code.strip() or f"ACT-{count + 1:02d}",
        session_id=payload.session_id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        concept_intro=payload.concept_intro.strip() or payload.description.strip(),
        objectives=payload.objectives,
        formulas=payload.formulas,
        resources=payload.resources,
        order=payload.order,
        status=payload.status,
    )
    db.add(act)
    record_audit(
        db,
        actor=actor,
        action="ACTIVITY_CREATED",
        resource_type="activity",
        resource_id=act.id,
        details=f"Created activity '{act.title}' in {ses.code}",
    )
    db.commit()
    db.refresh(act)
    return _activity_out(act)


@router.delete("/activities/{activity_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_activity(
    activity_id: str,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    act = db.query(Activity).filter(Activity.id == activity_id).first()
    if not act:
        raise HTTPException(status_code=404, detail="Activity not found.")
    db.delete(act)
    record_audit(
        db,
        actor=actor,
        action="ACTIVITY_DELETED",
        resource_type="activity",
        resource_id=activity_id,
        details=f"Deleted activity '{act.title}'",
    )
    db.commit()
    return None


@router.patch("/activities/{activity_id}", response_model=ActivityOut)
def update_activity(
    activity_id: str,
    payload: ActivityUpdate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    act = db.query(Activity).filter(Activity.id == activity_id).first()
    if not act:
        raise HTTPException(status_code=404, detail="Activity not found.")

    if payload.code is not None:
        act.code = payload.code.strip()
    if payload.session_id is not None:
        act.session_id = payload.session_id
    if payload.title is not None:
        act.title = payload.title.strip()
    if payload.description is not None:
        act.description = payload.description.strip()
    if payload.concept_intro is not None:
        act.concept_intro = payload.concept_intro.strip()
    if payload.objectives is not None:
        act.objectives = payload.objectives
    if payload.formulas is not None:
        act.formulas = payload.formulas
    if payload.resources is not None:
        act.resources = payload.resources
    if payload.order is not None:
        act.order = payload.order
    if payload.status is not None:
        act.status = payload.status

    record_audit(
        db,
        actor=actor,
        action="ACTIVITY_UPDATED",
        resource_type="activity",
        resource_id=act.id,
        details=f"Updated activity '{act.title}'",
    )
    db.commit()
    db.refresh(act)
    return _activity_out(act)


@router.delete("/activities/{activity_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_activity(
    activity_id: str,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    act = db.query(Activity).filter(Activity.id == activity_id).first()
    if not act:
        raise HTTPException(status_code=404, detail="Activity not found.")
    db.delete(act)
    record_audit(
        db,
        actor=actor,
        action="ACTIVITY_DELETED",
        resource_type="activity",
        resource_id=activity_id,
        details=f"Deleted activity '{act.title}'",
    )
    db.commit()
    return None


# ---------------- Formulas ----------------
@router.get("/formulas")
def list_formulas(
    session_id: Optional[str] = Query(default=None, alias="sessionId"),
    db: Session = Depends(get_db),
):
    q = db.query(Formula)
    if session_id:
        q = q.filter(Formula.session_id == session_id)
    rows = q.order_by(Formula.created_at.desc()).all()
    return [
        {
            "id": f.id,
            "title": f.title,
            "expression": f.expression,
            "sessionId": f.session_id,
            "description": f.description,
        }
        for f in rows
    ]


@router.post("/formulas", status_code=status.HTTP_201_CREATED)
def create_formula(
    payload: FormulaCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    f = Formula(
        id=f"frm-{uuid.uuid4().hex[:8]}",
        title=payload.title.strip(),
        expression=payload.expression.strip(),
        session_id=payload.session_id,
        description=payload.description.strip(),
        created_by=actor.id,
    )
    db.add(f)
    db.commit()
    db.refresh(f)
    return {
        "id": f.id,
        "title": f.title,
        "expression": f.expression,
        "sessionId": f.session_id,
        "description": f.description,
    }
