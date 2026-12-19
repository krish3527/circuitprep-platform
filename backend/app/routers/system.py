from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, record_audit, require_roles
from app.db.models import AuditLog, Notification, SystemSettings, User
from app.db.session import get_db
from app.schemas.schemas import SystemSettingsUpdate

router = APIRouter(tags=["System & Governance"])


def _settings_to_dict(s: SystemSettings) -> dict:
    return {
        "institutionName": s.institution_name,
        "department": s.department,
        "allowedDomain": s.allowed_domain,
        "enforceSrmEmail": s.enforce_srm_email,
        "themeMode": s.theme_mode,
    }


@router.get("/system/settings")
def get_system_settings(db: Session = Depends(get_db)):
    s = db.query(SystemSettings).filter(SystemSettings.id == 1).first()
    if not s:
        s = SystemSettings(id=1)
        db.add(s)
        db.commit()
        db.refresh(s)
    return _settings_to_dict(s)


@router.put("/system/settings")
def update_system_settings(
    payload: SystemSettingsUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    s = db.query(SystemSettings).filter(SystemSettings.id == 1).first()
    if not s:
        s = SystemSettings(id=1)
        db.add(s)

    if payload.institution_name is not None:
        s.institution_name = payload.institution_name
    if payload.department is not None:
        s.department = payload.department
    if payload.allowed_domain is not None:
        s.allowed_domain = payload.allowed_domain
    if payload.enforce_srm_email is not None:
        s.enforce_srm_email = payload.enforce_srm_email
    if payload.theme_mode is not None:
        s.theme_mode = payload.theme_mode

    record_audit(
        db,
        actor=admin,
        action="SETTINGS_UPDATED",
        resource_type="system_settings",
        resource_id="1",
        details="Updated institutional platform settings",
    )
    db.commit()
    db.refresh(s)
    return _settings_to_dict(s)


@router.get("/audit")
def list_audit_logs(
    limit: int = 100,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["admin"])),
):
    rows = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(min(limit, 500)).all()
    return [
        {
            "id": r.id,
            "actorEmail": r.actor_email,
            "action": r.action,
            "resourceType": r.resource_type,
            "resourceId": r.resource_id,
            "details": r.details,
            "createdAt": r.created_at.isoformat(),
        }
        for r in rows
    ]


@router.get("/notifications")
def list_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(Notification)
        .filter((Notification.user_id == current_user.id) | (Notification.role_target == current_user.role))
        .order_by(Notification.created_at.desc())
        .limit(50)
        .all()
    )
    return [
        {
            "id": n.id,
            "title": n.title,
            "message": n.message,
            "isRead": n.is_read,
            "createdAt": n.created_at.isoformat(),
        }
        for n in rows
    ]


@router.post("/notifications/{notif_id}/read")
def mark_notification_read(
    notif_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    n = db.query(Notification).filter(Notification.id == notif_id).first()
    if n and (n.user_id == current_user.id or n.role_target == current_user.role):
        n.is_read = True
        db.commit()
    return {"ok": True}
