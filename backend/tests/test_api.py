import io
import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Ensure backend root is on sys.path and use an isolated test DB
BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))
os.environ["DATABASE_URL"] = f"sqlite:///{(BACKEND_DIR / 'test_circuitprep.db').as_posix()}"
os.environ["SUPABASE_URL"] = ""
os.environ["SUPABASE_SECRET_KEY"] = ""

from app.db.session import engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    test_db = BACKEND_DIR / "test_circuitprep.db"
    if test_db.exists():
        test_db.unlink()
    with TestClient(app) as c:
        yield c
    engine.dispose()
    if test_db.exists():
        test_db.unlink()


def _login(client: TestClient, email: str, password: str, role: str) -> str:
    res = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password, "role": role, "remember_me": False},
    )
    assert res.status_code == 200, res.text
    data = res.json()
    assert data["authenticated"] is True
    return data["access_token"]


def test_health_and_seeded_curriculum(client: TestClient):
    assert client.get("/health").status_code == 200

    subjects = client.get("/api/v1/subjects").json()
    assert len(subjects) >= 1
    assert subjects[0]["code"] == "ECA"

    sessions = client.get("/api/v1/sessions").json()
    assert len(sessions) == 3

    activities = client.get("/api/v1/activities").json()
    assert len(activities) == 15


def test_auth_domain_validation_and_rbac(client: TestClient):
    bad = client.post(
        "/api/v1/auth/login",
        json={"email": "user@gmail.com", "password": "Password123", "role": "student"},
    )
    assert bad.status_code == 422

    # Unauthenticated access to admin users must fail
    assert client.get("/api/v1/users").status_code == 401

    student_token = _login(client, "student@srmist.edu.in", "Student@123", "student")
    # Student cannot access admin users or create questions
    assert (
        client.get("/api/v1/users", headers={"Authorization": f"Bearer {student_token}"}).status_code
        == 403
    )
    assert (
        client.post(
            "/api/v1/questions",
            headers={"Authorization": f"Bearer {student_token}"},
            json={"title": "Test", "description": "Test desc"},
        ).status_code
        == 403
    )


def test_faculty_question_upload_and_quiz_flow(client: TestClient):
    faculty_token = _login(client, "faculty@srmist.edu.in", "Faculty@123", "faculty")
    headers = {"Authorization": f"Bearer {faculty_token}"}

    # Create question with Faculty Editor type name -> normalized to MCQ
    q_res = client.post(
        "/api/v1/questions",
        headers=headers,
        json={
            "subjectId": "sub-eca",
            "sessionId": "ses-s4-s5",
            "activityId": "act-s4-1",
            "type": "Multiple Choice",
            "difficulty": "Easy",
            "marks": 2,
            "title": "Equivalent Series Resistance",
            "description": "Find total resistance of 4 ohm and 6 ohm in series.",
            "options": ["10 ohm", "2.4 ohm", "24 ohm", "2 ohm"],
            "correctAnswer": "10 ohm",
            "status": "published",
        },
    )
    assert q_res.status_code == 201, q_res.text
    q_data = q_res.json()
    assert q_data["type"] == "MCQ"

    # Duplicate question
    dup_res = client.post(f"/api/v1/questions/{q_data['id']}/duplicate", headers=headers)
    assert dup_res.status_code == 201
    assert dup_res.json()["status"] == "draft"

    # Upload study material PDF
    mat_res = client.post(
        "/api/v1/materials",
        headers=headers,
        data={"title": "KCL Notes", "sessionId": "ses-s4-s5", "description": "Unit 1"},
        files={"file": ("kcl_notes.pdf", io.BytesIO(b"%PDF-1.4 mock"), "application/pdf")},
    )
    assert mat_res.status_code == 201, mat_res.text
    assert mat_res.json()["fileName"] == "kcl_notes.pdf"

    # Upload circuit diagram PNG
    dgm_res = client.post(
        "/api/v1/diagrams",
        headers=headers,
        data={"title": "Bridge Circuit", "sessionId": "ses-s9-s10"},
        files={"file": ("bridge.png", io.BytesIO(b"\x89PNG\r\n\x1a\n"), "image/png")},
    )
    assert dgm_res.status_code == 201, dgm_res.text

    # Create quiz
    qz_res = client.post(
        "/api/v1/quizzes",
        headers=headers,
        json={
            "title": "S4-S5 Quick Check",
            "sessionId": "ses-s4-s5",
            "questionIds": [q_data["id"]],
            "durationMinutes": 15,
        },
    )
    assert qz_res.status_code == 201


def test_student_attempt_progress_bookmark_and_admin_moderation(client: TestClient):
    student_token = _login(client, "student@srmist.edu.in", "Student@123", "student")
    s_headers = {"Authorization": f"Bearer {student_token}"}

    questions = client.get("/api/v1/questions?status=published").json()
    assert len(questions) >= 1
    qid = questions[0]["id"]

    # Bookmark toggle
    bm1 = client.post(f"/api/v1/bookmarks/{qid}", headers=s_headers)
    assert bm1.status_code == 200 and bm1.json()["bookmarked"] is True

    # Submit attempt
    att = client.post(
        "/api/v1/attempts",
        headers=s_headers,
        json={
            "activityId": "act-s4-1",
            "mode": "Practice",
            "score": 2,
            "maxScore": 2,
            "correctCount": 1,
            "totalQuestions": 1,
            "timeTakenSec": 42,
            "answers": {qid: "10 ohm"},
        },
    )
    assert att.status_code == 201

    prog = client.get("/api/v1/progress", headers=s_headers).json()
    assert "act-s4-1" in prog["completedActivityIds"]
    assert qid in prog["bookmarkedQuestionIds"]
    assert len(prog["recentAttempts"]) == 1

    # Flag content as student, moderate as admin
    flag_res = client.post(
        "/api/v1/content-flags",
        headers=s_headers,
        json={"resourceType": "question", "resourceId": qid, "reason": "Check unit formatting"},
    )
    assert flag_res.status_code == 201
    flag_id = flag_res.json()["id"]

    admin_token = _login(client, "admin@srmist.edu.in", "Admin@123", "admin")
    a_headers = {"Authorization": f"Bearer {admin_token}"}

    mod_res = client.post(
        f"/api/v1/content-flags/{flag_id}/moderate",
        headers=a_headers,
        json={"action": "resolve"},
    )
    assert mod_res.status_code == 200
    assert mod_res.json()["status"] == "resolved"

    audit = client.get("/api/v1/audit", headers=a_headers).json()
    assert len(audit) >= 1
