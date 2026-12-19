import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, record_audit, require_roles
from app.db.models import Assessment, Quiz, StudentAttempt, StudentBookmark, User
from app.db.session import get_db
from app.schemas.schemas import AssessmentCreate, AttemptCreate, QuizCreate, QuizUpdate

router = APIRouter(tags=["Quizzes, Assessments & Progress"])


def _quiz_out(r: Quiz) -> dict:
    return {
        "id": r.id,
        "title": r.title,
        "description": r.description or "",
        "subjectId": r.subject_id,
        "sessionId": r.session_id,
        "questionIds": r.question_ids or [],
        "durationMinutes": r.duration_minutes,
        "timeLimitMinutes": r.duration_minutes,
        "maxAttempts": r.max_attempts,
        "allowRetake": r.allow_retake,
        "shuffleQuestions": r.shuffle_questions,
        "shuffleOptions": r.shuffle_options,
        "schedulingStatus": r.scheduling_status,
        "startDate": r.start_date,
        "startTime": r.start_time,
        "endDate": r.end_date,
        "endTime": r.end_time,
        "resultReleaseMode": r.result_release_mode,
        "releaseDate": r.release_date,
        "releaseTime": r.release_time,
        "showCorrectAnswers": r.show_correct_answers,
        "showExplanations": r.show_explanations,
        "releaseResultsImmediately": r.release_results_immediately,
        "status": r.status,
        "createdAt": r.created_at.isoformat(),
    }


@router.get("/quizzes")
def list_quizzes(session_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Quiz)
    if session_id:
        q = q.filter(Quiz.session_id == session_id)
    rows = q.order_by(Quiz.created_at.desc()).all()
    return [_quiz_out(r) for r in rows]


@router.post("/quizzes", status_code=status.HTTP_201_CREATED)
def create_quiz(
    payload: QuizCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    quiz = Quiz(
        id=f"qz-{uuid.uuid4().hex[:10]}",
        title=payload.title.strip(),
        description=payload.description.strip(),
        subject_id=payload.subject_id,
        session_id=payload.session_id,
        question_ids=payload.question_ids,
        duration_minutes=payload.duration_minutes,
        max_attempts=payload.max_attempts,
        allow_retake=payload.allow_retake,
        shuffle_questions=payload.shuffle_questions,
        shuffle_options=payload.shuffle_options,
        scheduling_status=payload.scheduling_status,
        start_date=payload.start_date,
        start_time=payload.start_time,
        end_date=payload.end_date,
        end_time=payload.end_time,
        result_release_mode=payload.result_release_mode,
        release_date=payload.release_date,
        release_time=payload.release_time,
        show_correct_answers=payload.show_correct_answers,
        show_explanations=payload.show_explanations,
        release_results_immediately=payload.result_release_mode == "immediate",
        status=payload.status,
        created_by=actor.id,
    )
    db.add(quiz)
    record_audit(
        db,
        actor=actor,
        action="QUIZ_CREATED",
        resource_type="quiz",
        resource_id=quiz.id,
        details=f"Created quiz '{quiz.title}'",
    )
    db.commit()
    db.refresh(quiz)
    return _quiz_out(quiz)


@router.patch("/quizzes/{quiz_id}")
def update_quiz(
    quiz_id: str,
    payload: QuizUpdate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found.")
    for key, val in payload.model_dump(exclude_unset=True).items():
        setattr(quiz, key, val)
    record_audit(
        db,
        actor=actor,
        action="QUIZ_UPDATED",
        resource_type="quiz",
        resource_id=quiz.id,
        details=f"Updated quiz '{quiz.title}'",
    )
    db.commit()
    db.refresh(quiz)
    return _quiz_out(quiz)


@router.delete("/quizzes/{quiz_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_quiz(
    quiz_id: str,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found.")
    db.delete(quiz)
    db.commit()
    return None


@router.get("/assessments")
def list_assessments(session_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Assessment)
    if session_id:
        q = q.filter(Assessment.session_id == session_id)
    rows = q.order_by(Assessment.created_at.desc()).all()
    return [
        {
            "id": a.id,
            "title": a.title,
            "sessionId": a.session_id,
            "quizId": a.quiz_id,
            "questionIds": a.question_ids or [],
            "durationMinutes": a.duration_minutes,
            "startsAt": a.starts_at.isoformat() if a.starts_at else None,
            "endsAt": a.ends_at.isoformat() if a.ends_at else None,
            "maxAttempts": a.max_attempts,
            "status": a.status,
        }
        for a in rows
    ]


@router.post("/assessments", status_code=status.HTTP_201_CREATED)
def create_assessment(
    payload: AssessmentCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    asmt = Assessment(
        id=f"asm-{uuid.uuid4().hex[:10]}",
        title=payload.title.strip(),
        session_id=payload.session_id,
        quiz_id=payload.quiz_id,
        question_ids=payload.question_ids,
        duration_minutes=payload.duration_minutes,
        starts_at=payload.starts_at,
        ends_at=payload.ends_at,
        max_attempts=payload.max_attempts,
        status=payload.status,
        created_by=actor.id,
    )
    db.add(asmt)
    record_audit(
        db,
        actor=actor,
        action="ASSESSMENT_CREATED",
        resource_type="assessment",
        resource_id=asmt.id,
        details=f"Scheduled assessment '{asmt.title}'",
    )
    db.commit()
    db.refresh(asmt)
    return {
        "id": asmt.id,
        "title": asmt.title,
        "sessionId": asmt.session_id,
        "quizId": asmt.quiz_id,
        "questionIds": asmt.question_ids or [],
        "durationMinutes": asmt.duration_minutes,
        "startsAt": asmt.starts_at.isoformat() if asmt.starts_at else None,
        "endsAt": asmt.ends_at.isoformat() if asmt.ends_at else None,
        "maxAttempts": asmt.max_attempts,
        "status": asmt.status,
    }


@router.post("/attempts", status_code=status.HTTP_201_CREATED)
def submit_attempt(
    payload: AttemptCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    attempt = StudentAttempt(
        id=f"att-{uuid.uuid4().hex[:10]}",
        student_id=current_user.id,
        activity_id=payload.activity_id,
        quiz_id=payload.quiz_id,
        assessment_id=payload.assessment_id,
        mode=payload.mode,
        score=payload.score,
        max_score=payload.max_score,
        correct_count=payload.correct_count,
        total_questions=payload.total_questions,
        time_taken_sec=payload.time_taken_sec,
        answers=payload.answers,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return {
        "id": attempt.id,
        "activityId": attempt.activity_id,
        "quizId": attempt.quiz_id,
        "assessmentId": attempt.assessment_id,
        "mode": attempt.mode,
        "score": attempt.score,
        "maxScore": attempt.max_score,
        "correctCount": attempt.correct_count,
        "totalQuestions": attempt.total_questions,
        "timeTakenSec": attempt.time_taken_sec,
        "createdAt": attempt.created_at.isoformat(),
    }


@router.get("/progress")
def get_student_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    attempts = (
        db.query(StudentAttempt)
        .filter(StudentAttempt.student_id == current_user.id)
        .order_by(StudentAttempt.created_at.desc())
        .all()
    )
    bookmarks = (
        db.query(StudentBookmark)
        .filter(StudentBookmark.student_id == current_user.id)
        .all()
    )

    completed_activities = list({a.activity_id for a in attempts if a.activity_id})
    attempted_questions = list({qid for a in attempts for qid in (a.answers or {}).keys()})
    score_history = [
        {
            "id": a.id,
            "date": a.created_at.isoformat(),
            "score": a.score,
            "maxScore": a.max_score,
            "percent": round((a.score / a.max_score) * 100, 1) if a.max_score else 0,
            "mode": a.mode,
        }
        for a in reversed(attempts)
    ]

    return {
        "completedActivityIds": completed_activities,
        "inProgressActivityIds": [],
        "bookmarkedQuestionIds": [b.question_id for b in bookmarks],
        "attemptedQuestionIds": attempted_questions,
        "scoreHistory": score_history,
        "recentAttempts": [
            {
                "id": a.id,
                "activityId": a.activity_id,
                "quizId": a.quiz_id,
                "assessmentId": a.assessment_id,
                "mode": a.mode,
                "score": a.score,
                "maxScore": a.max_score,
                "timeTakenSec": a.time_taken_sec,
                "createdAt": a.created_at.isoformat(),
            }
            for a in attempts[:20]
        ],
    }


@router.post("/bookmarks/{question_id}")
def toggle_bookmark(
    question_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = (
        db.query(StudentBookmark)
        .filter(
            StudentBookmark.student_id == current_user.id,
            StudentBookmark.question_id == question_id,
        )
        .first()
    )
    if existing:
        db.delete(existing)
        db.commit()
        return {"questionId": question_id, "bookmarked": False}

    bm = StudentBookmark(
        id=f"bmk-{uuid.uuid4().hex[:10]}",
        student_id=current_user.id,
        question_id=question_id,
    )
    db.add(bm)
    db.commit()
    return {"questionId": question_id, "bookmarked": True}


@router.get("/analytics/class")
def get_class_analytics(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["faculty", "admin"])),
):
    attempts = db.query(StudentAttempt).all()
    total_attempts = len(attempts)
    avg_accuracy = 0.0
    if total_attempts:
        pcts = [(a.score / a.max_score) * 100 for a in attempts if a.max_score]
        avg_accuracy = round(sum(pcts) / len(pcts), 1) if pcts else 0.0

    unique_students = len({a.student_id for a in attempts})
    return {
        "totalAttempts": total_attempts,
        "activeStudents": unique_students,
        "averageAccuracy": avg_accuracy,
    }
