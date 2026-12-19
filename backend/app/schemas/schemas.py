from datetime import datetime
from typing import Any, Dict, List, Literal, Optional

from pydantic import BaseModel, Field, field_validator

from app.core.config import settings


def validate_srm_email_value(v: str) -> str:
    normalized = v.strip().lower()
    if "@" not in normalized or not normalized.endswith(settings.ALLOWED_EMAIL_DOMAIN):
        raise ValueError(
            f"Please use your official SRM university email address ({settings.ALLOWED_EMAIL_DOMAIN})."
        )
    local = normalized[: -len(settings.ALLOWED_EMAIL_DOMAIN)]
    if not local or "@" in local:
        raise ValueError("Enter a valid university email address.")
    return normalized


# ---------------- Auth & Users ----------------
class LoginRequest(BaseModel):
    email: str
    password: str = Field(min_length=6)
    role: Literal["student", "faculty", "admin"] = "student"
    remember_me: bool = False

    @field_validator("email")
    @classmethod
    def check_srm_email(cls, v: str) -> str:
        return validate_srm_email_value(v)


class ForgotPasswordRequest(BaseModel):
    email: str

    @field_validator("email")
    @classmethod
    def check_srm_email(cls, v: str) -> str:
        return validate_srm_email_value(v)


class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str
    password: str = Field(default="CircuitPrep@123", min_length=6)
    role: Literal["student", "faculty", "admin"] = "student"
    identifier: str = ""
    department: str = "Department of Electrical and Electronics Engineering"

    @field_validator("email")
    @classmethod
    def check_srm_email(cls, v: str) -> str:
        return validate_srm_email_value(v)


class UserUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[Literal["student", "faculty", "admin"]] = None
    identifier: Optional[str] = None
    department: Optional[str] = None
    status: Optional[Literal["active", "inactive"]] = None


class BulkUserRow(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str
    role: Literal["student", "faculty", "admin"] = "student"
    department: str = "Department of Electrical and Electronics Engineering"
    identifier: str = ""

    @field_validator("email")
    @classmethod
    def check_srm_email(cls, v: str) -> str:
        return validate_srm_email_value(v)


class BulkImportJsonRequest(BaseModel):
    rows: List[BulkUserRow]


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: str
    identifier: str = ""
    department: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    authenticated: bool = True
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------------- Subjects, Sessions, Activities ----------------
class SubjectCreate(BaseModel):
    code: str = Field(min_length=1, max_length=32)
    name: str = Field(min_length=1, max_length=200)
    department: str = "Department of Electrical and Electronics Engineering"
    description: str = ""
    status: Literal["active", "archived"] = "active"


class SubjectOut(BaseModel):
    id: str
    code: str
    name: str
    department: str
    description: str
    status: str

    model_config = {"from_attributes": True}


class SessionCreate(BaseModel):
    code: str = Field(min_length=1, max_length=32)
    subject_id: str = Field(alias="subjectId", default="sub-eca")
    title: str = Field(min_length=1, max_length=200)
    description: str = ""
    order: int = 1
    status: Literal["active", "archived"] = "active"

    model_config = {"populate_by_name": True}


class SessionOut(BaseModel):
    id: str
    code: str
    subjectId: str
    title: str
    description: str
    order: int
    status: str


class ActivityCreate(BaseModel):
    code: str = ""
    session_id: str = Field(alias="sessionId")
    title: str = Field(min_length=1, max_length=250)
    description: str = ""
    concept_intro: str = Field(alias="conceptIntro", default="")
    objectives: List[str] = Field(default_factory=list)
    formulas: List[Any] = Field(default_factory=list)
    resources: List[Any] = Field(default_factory=list)
    order: int = 1
    status: Literal["draft", "published"] = "published"

    model_config = {"populate_by_name": True}


class ActivityUpdate(BaseModel):
    code: Optional[str] = None
    session_id: Optional[str] = Field(alias="sessionId", default=None)
    title: Optional[str] = None
    description: Optional[str] = None
    concept_intro: Optional[str] = Field(alias="conceptIntro", default=None)
    objectives: Optional[List[str]] = None
    formulas: Optional[List[Any]] = None
    resources: Optional[List[Any]] = None
    order: Optional[int] = None
    status: Optional[Literal["draft", "published"]] = None

    model_config = {"populate_by_name": True}


class ActivityOut(BaseModel):
    id: str
    code: str
    sessionId: str
    title: str
    description: str
    conceptIntro: str
    objectives: List[str]
    formulas: List[Any]
    resources: List[Any]
    order: int
    status: str


# ---------------- Questions ----------------
QUESTION_TYPE_MAP = {
    "Multiple Choice": "MCQ",
    "Descriptive": "Short Answer",
    "Diagram-Based": "Circuit Diagram",
}


class QuestionCreate(BaseModel):
    subject_id: str = Field(alias="subjectId", default="sub-eca")
    session_id: str = Field(alias="sessionId", default="ses-s4-s5")
    activity_id: Optional[str] = Field(alias="activityId", default=None)
    type: str = "MCQ"
    difficulty: Literal["Easy", "Medium", "Hard"] = "Medium"
    marks: int = 2
    time_limit_sec: int = Field(alias="timeLimitSec", default=120)
    title: str = Field(min_length=1, max_length=300)
    description: str = Field(min_length=1)
    options: List[str] = Field(default_factory=list)
    correct_answer: str = Field(alias="correctAnswer", default="")
    unit: str = ""
    tolerance: float = 0.05
    formula: str = ""
    explanation: str = ""
    solution_steps: str = Field(alias="solutionSteps", default="")
    image_url: str = Field(alias="imageUrl", default="")
    pdf_url: str = Field(alias="pdfUrl", default="")
    status: Literal["draft", "published"] = "draft"

    model_config = {"populate_by_name": True}

    @field_validator("type")
    @classmethod
    def normalize_question_type(cls, v: str) -> str:
        return QUESTION_TYPE_MAP.get(v, v)


class QuestionUpdate(BaseModel):
    session_id: Optional[str] = Field(alias="sessionId", default=None)
    activity_id: Optional[str] = Field(alias="activityId", default=None)
    type: Optional[str] = None
    difficulty: Optional[Literal["Easy", "Medium", "Hard"]] = None
    marks: Optional[int] = None
    time_limit_sec: Optional[int] = Field(alias="timeLimitSec", default=None)
    title: Optional[str] = None
    description: Optional[str] = None
    options: Optional[List[str]] = None
    correct_answer: Optional[str] = Field(alias="correctAnswer", default=None)
    unit: Optional[str] = None
    tolerance: Optional[float] = None
    formula: Optional[str] = None
    explanation: Optional[str] = None
    solution_steps: Optional[str] = Field(alias="solutionSteps", default=None)
    status: Optional[Literal["draft", "published"]] = None

    model_config = {"populate_by_name": True}


# ---------------- Quizzes, Assessments, Attempts, Flags, Settings ----------------
class FormulaCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    expression: str = Field(min_length=1, max_length=500)
    session_id: Optional[str] = Field(alias="sessionId", default=None)
    description: str = ""

    model_config = {"populate_by_name": True}


class QuizCreate(BaseModel):
    title: str = Field(min_length=1, max_length=250)
    description: str = ""
    subject_id: Optional[str] = Field(alias="subjectId", default="sub-eca")
    session_id: Optional[str] = Field(alias="sessionId", default=None)
    question_ids: List[str] = Field(alias="questionIds", default_factory=list)
    duration_minutes: int = Field(alias="timeLimitMinutes", default=30)
    max_attempts: int = Field(alias="maxAttempts", default=1)
    allow_retake: bool = Field(alias="allowRetake", default=False)
    shuffle_questions: bool = Field(alias="shuffleQuestions", default=True)
    shuffle_options: bool = Field(alias="shuffleOptions", default=True)
    scheduling_status: Literal["draft", "scheduled", "active", "closed", "published"] = Field(
        alias="schedulingStatus", default="scheduled"
    )
    start_date: str = Field(alias="startDate", default="")
    start_time: str = Field(alias="startTime", default="09:00")
    end_date: str = Field(alias="endDate", default="")
    end_time: str = Field(alias="endTime", default="17:00")
    result_release_mode: Literal["immediate", "scheduled", "manual"] = Field(
        alias="resultReleaseMode", default="immediate"
    )
    release_date: str = Field(alias="releaseDate", default="")
    release_time: str = Field(alias="releaseTime", default="18:00")
    show_correct_answers: bool = Field(alias="showCorrectAnswers", default=True)
    show_explanations: bool = Field(alias="showExplanations", default=True)
    release_results_immediately: bool = Field(alias="releaseResultsImmediately", default=True)
    status: Literal["draft", "scheduled", "active", "closed", "published"] = "scheduled"

    model_config = {"populate_by_name": True}


class QuizUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    scheduling_status: Optional[str] = Field(alias="schedulingStatus", default=None)
    start_date: Optional[str] = Field(alias="startDate", default=None)
    start_time: Optional[str] = Field(alias="startTime", default=None)
    end_date: Optional[str] = Field(alias="endDate", default=None)
    end_time: Optional[str] = Field(alias="endTime", default=None)
    max_attempts: Optional[int] = Field(alias="maxAttempts", default=None)
    duration_minutes: Optional[int] = Field(alias="timeLimitMinutes", default=None)
    allow_retake: Optional[bool] = Field(alias="allowRetake", default=None)
    result_release_mode: Optional[str] = Field(alias="resultReleaseMode", default=None)
    status: Optional[str] = None

    model_config = {"populate_by_name": True}


class AssessmentCreate(BaseModel):
    title: str = Field(min_length=1, max_length=250)
    session_id: Optional[str] = Field(alias="sessionId", default=None)
    quiz_id: Optional[str] = Field(alias="quizId", default=None)
    question_ids: List[str] = Field(alias="questionIds", default_factory=list)
    duration_minutes: int = Field(alias="durationMinutes", default=30)
    starts_at: Optional[datetime] = Field(alias="startsAt", default=None)
    ends_at: Optional[datetime] = Field(alias="endsAt", default=None)
    max_attempts: int = Field(alias="maxAttempts", default=1)
    status: Literal["draft", "scheduled", "closed"] = "scheduled"

    model_config = {"populate_by_name": True}


class AttemptCreate(BaseModel):
    activity_id: Optional[str] = Field(alias="activityId", default=None)
    quiz_id: Optional[str] = Field(alias="quizId", default=None)
    assessment_id: Optional[str] = Field(alias="assessmentId", default=None)
    mode: Literal["Practice", "Test"] = "Practice"
    score: float = 0.0
    max_score: float = Field(alias="maxScore", default=0.0)
    correct_count: int = Field(alias="correctCount", default=0)
    total_questions: int = Field(alias="totalQuestions", default=0)
    time_taken_sec: int = Field(alias="timeTakenSec", default=0)
    answers: Dict[str, Any] = Field(default_factory=dict)

    model_config = {"populate_by_name": True}


class ContentFlagCreate(BaseModel):
    resource_type: Literal["question", "material", "diagram"] = Field(alias="resourceType")
    resource_id: str = Field(alias="resourceId")
    reason: str = Field(min_length=3)

    model_config = {"populate_by_name": True}


class SystemSettingsUpdate(BaseModel):
    institution_name: Optional[str] = Field(alias="institutionName", default=None)
    department: Optional[str] = None
    allowed_domain: Optional[str] = Field(alias="allowedDomain", default=None)
    enforce_srm_email: Optional[bool] = Field(alias="enforceSrmEmail", default=None)
    theme_mode: Optional[Literal["light", "dark-ready"]] = Field(alias="themeMode", default=None)

    model_config = {"populate_by_name": True}
