import csv
import io
import uuid
from typing import List, Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.core.deps import record_audit, require_roles
from app.core.security import get_password_hash
from app.db.models import User
from app.db.session import get_db
from app.schemas.schemas import (
    BulkImportJsonRequest,
    UserCreate,
    UserOut,
    UserUpdate,
    validate_srm_email_value,
)

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("", response_model=List[UserOut])
def list_users(
    role: Optional[str] = Query(default=None),
    user_status: Optional[str] = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["admin"])),
):
    q = db.query(User)
    if role and role != "all":
        q = q.filter(User.role == role)
    if user_status and user_status != "all":
        q = q.filter(User.status == user_status)
    return q.order_by(User.name.asc()).all()


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=409, detail="A user with this SRM email already exists.")

    user = User(
        id=f"usr-{uuid.uuid4().hex[:10]}",
        name=payload.name.strip(),
        email=payload.email,
        hashed_password=get_password_hash(payload.password),
        role=payload.role,
        identifier=payload.identifier.strip(),
        department=payload.department.strip(),
        status="active",
    )
    db.add(user)
    record_audit(
        db,
        actor=admin,
        action="USER_CREATED",
        resource_type="user",
        resource_id=user.id,
        details=f"Onboarded {user.email} as {user.role}",
    )
    db.commit()
    db.refresh(user)
    return user


@router.patch("/{user_id}", response_model=UserOut)
def update_user(
    user_id: str,
    payload: UserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    if payload.name is not None:
        user.name = payload.name.strip()
    if payload.role is not None:
        user.role = payload.role
    if payload.identifier is not None:
        user.identifier = payload.identifier.strip()
    if payload.department is not None:
        user.department = payload.department.strip()
    if payload.status is not None:
        user.status = payload.status

    record_audit(
        db,
        actor=admin,
        action="USER_UPDATED",
        resource_type="user",
        resource_id=user.id,
        details=f"Updated user {user.email} (role={user.role}, status={user.status})",
    )
    db.commit()
    db.refresh(user)
    return user


@router.post("/bulk-import")
async def bulk_import_users(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    raw = (await file.read()).decode("utf-8", errors="replace")
    reader = csv.DictReader(io.StringIO(raw))
    created = 0
    skipped = 0
    errors = []

    for idx, row in enumerate(reader, start=2):
        try:
            email = validate_srm_email_value(row.get("email", ""))
            name = (row.get("name") or "").strip()
            role = (row.get("role") or "student").strip().lower()
            if not name or role not in {"student", "faculty", "admin"}:
                skipped += 1
                continue
            if db.query(User).filter(User.email == email).first():
                skipped += 1
                continue
            user = User(
                id=f"usr-{uuid.uuid4().hex[:10]}",
                name=name,
                email=email,
                hashed_password=get_password_hash(row.get("password") or "CircuitPrep@123"),
                role=role,
                department=(row.get("department") or "Department of Electrical and Electronics Engineering").strip(),
                status="active",
            )
            db.add(user)
            created += 1
        except Exception as exc:
            errors.append(f"Row {idx}: {exc}")

    record_audit(
        db,
        actor=admin,
        action="USERS_BULK_IMPORTED",
        resource_type="user",
        details=f"Imported {created} users, skipped {skipped}",
    )
    db.commit()
    return {"created": created, "skipped": skipped, "errors": errors}


@router.post("/bulk-import-json", response_model=List[UserOut], status_code=status.HTTP_201_CREATED)
def bulk_import_users_json(
    payload: BulkImportJsonRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    created_users = []
    for row in payload.rows:
        if db.query(User).filter(User.email == row.email).first():
            continue
        user = User(
            id=f"usr-{uuid.uuid4().hex[:10]}",
            name=row.name.strip(),
            email=row.email,
            hashed_password=get_password_hash("CircuitPrep@123"),
            role=row.role,
            identifier=row.identifier.strip(),
            department=row.department.strip(),
            status="active",
        )
        db.add(user)
        created_users.append(user)

    record_audit(
        db,
        actor=admin,
        action="USERS_BULK_IMPORTED",
        resource_type="user",
        details=f"Imported {len(created_users)} users via JSON",
    )
    db.commit()
    for u in created_users:
        db.refresh(u)
    return created_users
