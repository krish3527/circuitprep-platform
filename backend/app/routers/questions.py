import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.deps import record_audit, require_roles
from app.db.models import Question, User
from app.db.session import get_db
from app.schemas.schemas import QUESTION_TYPE_MAP, QuestionCreate, QuestionUpdate

router = APIRouter(prefix="/questions", tags=["Questions"])


def _question_out(q: Question) -> dict:
    return {
        "id": q.id,
        "subjectId": q.subject_id,
        "sessionId": q.session_id,
        "activityId": q.activity_id,
        "type": q.type,
        "difficulty": q.difficulty,
        "marks": q.marks,
        "timeLimitSec": q.time_limit_sec,
        "title": q.title,
        "description": q.description,
        "options": q.options or [],
        "correctAnswer": q.correct_answer,
        "unit": q.unit,
        "tolerance": q.tolerance,
        "formula": q.formula,
        "explanation": q.explanation,
        "solutionSteps": q.solution_steps,
        "imageUrl": q.image_url,
        "pdfUrl": q.pdf_url,
        "status": q.status,
        "createdAt": q.created_at.isoformat(),
    }


@router.get("")
def list_questions(
    session_id: Optional[str] = Query(default=None, alias="sessionId"),
    q_type: Optional[str] = Query(default=None, alias="type"),
    difficulty: Optional[str] = Query(default=None),
    q_status: Optional[str] = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
):
    query = db.query(Question)
    if session_id and session_id != "all":
        query = query.filter(Question.session_id == session_id)
    if q_type and q_type != "all":
        normalized_type = QUESTION_TYPE_MAP.get(q_type, q_type)
        query = query.filter(Question.type == normalized_type)
    if difficulty and difficulty != "all":
        query = query.filter(Question.difficulty == difficulty)
    if q_status and q_status != "all":
        query = query.filter(Question.status == q_status)

    rows = query.order_by(Question.created_at.desc()).all()
    return [_question_out(r) for r in rows]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_question(
    payload: QuestionCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    q = Question(
        id=f"q-{uuid.uuid4().hex[:10]}",
        subject_id=payload.subject_id,
        session_id=payload.session_id,
        activity_id=payload.activity_id,
        type=payload.type,
        difficulty=payload.difficulty,
        marks=payload.marks,
        time_limit_sec=payload.time_limit_sec,
        title=payload.title.strip(),
        description=payload.description.strip(),
        options=payload.options,
        correct_answer=payload.correct_answer.strip(),
        unit=payload.unit.strip(),
        tolerance=payload.tolerance,
        formula=payload.formula.strip(),
        explanation=payload.explanation.strip(),
        solution_steps=payload.solution_steps.strip(),
        image_url=payload.image_url,
        pdf_url=payload.pdf_url,
        status=payload.status,
        author_id=actor.id,
    )
    db.add(q)
    record_audit(
        db,
        actor=actor,
        action="QUESTION_CREATED",
        resource_type="question",
        resource_id=q.id,
        details=f"Created {q.type} question '{q.title}' ({q.status})",
    )
    db.commit()
    db.refresh(q)
    return _question_out(q)


@router.patch("/{question_id}")
def update_question(
    question_id: str,
    payload: QuestionUpdate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    q = db.query(Question).filter(Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found.")

    data = payload.model_dump(exclude_unset=True)
    if "type" in data and data["type"]:
        data["type"] = QUESTION_TYPE_MAP.get(data["type"], data["type"])
    for key, val in data.items():
        setattr(q, key, val)

    record_audit(
        db,
        actor=actor,
        action="QUESTION_UPDATED",
        resource_type="question",
        resource_id=q.id,
        details=f"Updated question '{q.title}' (status={q.status})",
    )
    db.commit()
    db.refresh(q)
    return _question_out(q)


@router.post("/{question_id}/duplicate", status_code=status.HTTP_201_CREATED)
def duplicate_question(
    question_id: str,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    src = db.query(Question).filter(Question.id == question_id).first()
    if not src:
        raise HTTPException(status_code=404, detail="Question not found.")

    copy_q = Question(
        id=f"q-{uuid.uuid4().hex[:10]}",
        subject_id=src.subject_id,
        session_id=src.session_id,
        activity_id=src.activity_id,
        type=src.type,
        difficulty=src.difficulty,
        marks=src.marks,
        time_limit_sec=src.time_limit_sec,
        title=f"{src.title} (Copy)",
        description=src.description,
        options=list(src.options or []),
        correct_answer=src.correct_answer,
        unit=src.unit,
        tolerance=src.tolerance,
        formula=src.formula,
        explanation=src.explanation,
        solution_steps=src.solution_steps,
        image_url=src.image_url,
        pdf_url=src.pdf_url,
        status="draft",
        author_id=actor.id,
    )
    db.add(copy_q)
    record_audit(
        db,
        actor=actor,
        action="QUESTION_DUPLICATED",
        resource_type="question",
        resource_id=copy_q.id,
        details=f"Duplicated from {src.id}",
    )
    db.commit()
    db.refresh(copy_q)
    return _question_out(copy_q)


@router.delete("/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_question(
    question_id: str,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    q = db.query(Question).filter(Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found.")
    db.delete(q)
    record_audit(
        db,
        actor=actor,
        action="QUESTION_DELETED",
        resource_type="question",
        resource_id=question_id,
        details=f"Deleted question '{q.title}'",
    )
    db.commit()
    return None
