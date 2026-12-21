from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.db.models import Activity, PracticeSession, Subject, SystemSettings, User


def seed_initial_data(db: Session) -> None:
    """Idempotent seed for structural ECA subject, 3 sessions, 15 activities, settings, and starter accounts."""
    if (
        db.query(SystemSettings).filter(SystemSettings.id == 1).first()
        and db.query(Subject).filter(Subject.id == "sub-eca").first()
        and db.query(User).filter(User.email == "admin@srmist.edu.in").first()
    ):
        return

    if not db.query(SystemSettings).filter(SystemSettings.id == 1).first():
        db.add(SystemSettings(id=1))

    if not db.query(Subject).filter(Subject.id == "sub-eca").first():
        db.add(
            Subject(
                id="sub-eca",
                code="ECA",
                name="Electric Circuit Analysis",
                department="Department of Electrical and Electronics Engineering",
                description=(
                    "Core undergraduate circuit analysis covering DC resistive networks, "
                    "circuit theorems, transient dynamics, AC phasors, and resonance."
                ),
                status="active",
            )
        )

    sessions_seed = [
        {
            "id": "ses-s4-s5",
            "code": "S4–S5",
            "title": "Practice Session S4–S5",
            "description": "Foundational DC network analysis, series-parallel reduction, and nodal/mesh formulation.",
            "order": 1,
        },
        {
            "id": "ses-s9-s10",
            "code": "S9–S10",
            "title": "Practice Session S9–S10",
            "description": "Network theorems, equivalent circuits, and maximum power transfer verification.",
            "order": 2,
        },
        {
            "id": "ses-s14-s15",
            "code": "S14–S15",
            "title": "Practice Session S14–S15",
            "description": "Transient response, sinusoidal steady-state phasor analysis, and resonance circuits.",
            "order": 3,
        },
    ]
    for s in sessions_seed:
        if not db.query(PracticeSession).filter(PracticeSession.id == s["id"]).first():
            db.add(PracticeSession(subject_id="sub-eca", status="active", **s))

    activities_seed = [
        # S4-S5 (5 activities)
        ("act-s4-1", "ses-s4-s5", 1, "Ohm's Law & Series-Parallel Equivalent Resistance"),
        ("act-s4-2", "ses-s4-s5", 2, "Kirchhoff's Current & Voltage Laws (KCL / KVL)"),
        ("act-s4-3", "ses-s4-s5", 3, "Voltage & Current Division in Multi-Branch Networks"),
        ("act-s4-4", "ses-s4-s5", 4, "Nodal Analysis with Independent & Dependent Sources"),
        ("act-s4-5", "ses-s4-s5", 5, "Mesh & Supermesh Formulation for Planar Circuits"),
        # S9-S10 (5 activities)
        ("act-s9-1", "ses-s9-s10", 1, "Superposition Theorem in Linear Multi-Source Networks"),
        ("act-s9-2", "ses-s9-s10", 2, "Thevenin's Equivalent Circuit Extraction"),
        ("act-s9-3", "ses-s9-s10", 3, "Norton's Equivalent & Source Transformation"),
        ("act-s9-4", "ses-s9-s10", 4, "Maximum Power Transfer Theorem & Load Matching"),
        ("act-s9-5", "ses-s9-s10", 5, "Reciprocity & Star-Delta (Y-Δ) Network Reduction"),
        # S14-S15 (5 activities)
        ("act-s14-1", "ses-s14-s15", 1, "First-Order RC & RL Natural and Step Transient Response"),
        ("act-s14-2", "ses-s14-s15", 2, "Second-Order RLC Underdamped, Critically Damped & Overdamped Response"),
        ("act-s14-3", "ses-s14-s15", 3, "Sinusoidal Steady-State Phasor & Impedance Analysis"),
        ("act-s14-4", "ses-s14-s15", 4, "AC Power: Real, Reactive, Apparent Power & Power Factor"),
        ("act-s14-5", "ses-s14-s15", 5, "Series & Parallel Resonance, Quality Factor (Q) & Bandwidth"),
    ]
    for idx, (act_id, ses_id, order, title) in enumerate(activities_seed, start=1):
        if not db.query(Activity).filter(Activity.id == act_id).first():
            db.add(
                Activity(
                    id=act_id,
                    code=f"ACT-{idx:02d}",
                    session_id=ses_id,
                    title=title,
                    description=f"Practical activity covering {title}.",
                    concept_intro=f"Practical activity covering {title}.",
                    objectives=[f"Understand and apply {title}"],
                    formulas=[],
                    resources=[],
                    order=order,
                    status="published",
                )
            )

    starter_users = [
        ("usr-admin-1", "EEE Department Admin", "admin@srmist.edu.in", "Admin@123", "admin", "ADM-001"),
        ("usr-faculty-1", "Dr. EEE Faculty", "faculty@srmist.edu.in", "Faculty@123", "faculty", "FAC-101"),
        ("usr-student-1", "EEE Student", "student@srmist.edu.in", "Student@123", "student", "RA2111005010001"),
    ]
    for uid, name, email, pw, role, identifier in starter_users:
        if not db.query(User).filter(User.email == email).first():
            db.add(
                User(
                    id=uid,
                    name=name,
                    email=email,
                    hashed_password=get_password_hash(pw),
                    role=role,
                    identifier=identifier,
                    status="active",
                )
            )

    db.commit()
