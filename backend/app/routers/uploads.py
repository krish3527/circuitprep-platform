import uuid
from pathlib import Path
from typing import Optional

import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import record_audit, require_roles
from app.db.models import CircuitDiagram, StudyMaterial, User
from app.db.session import get_db

router = APIRouter(tags=["Materials & Diagrams"])

ALLOWED_MATERIAL_EXTS = {".pdf", ".doc", ".docx", ".ppt", ".pptx", ".txt", ".md"}
ALLOWED_DIAGRAM_EXTS = {".png", ".jpg", ".jpeg", ".svg", ".webp"}


def _upload_to_supabase(object_path: str, content: bytes, content_type: str) -> str:
    base = settings.SUPABASE_URL.rstrip("/")
    bucket = settings.SUPABASE_STORAGE_BUCKET
    url = f"{base}/storage/v1/object/{bucket}/{object_path}"
    headers = {
        "apikey": settings.SUPABASE_SECRET_KEY,
        "Authorization": f"Bearer {settings.SUPABASE_SECRET_KEY}",
        "Content-Type": content_type or "application/octet-stream",
        "x-upsert": "true",
    }
    resp = httpx.post(url, headers=headers, content=content, timeout=20.0)
    if resp.status_code not in (200, 201):
        raise HTTPException(
            status_code=502,
            detail=f"Supabase Storage upload failed ({resp.status_code}): {resp.text}",
        )
    return f"{base}/storage/v1/object/public/{bucket}/{object_path}"


def _save_upload(upload: UploadFile, subdir: str, allowed_exts: set) -> tuple[str, str]:
    orig_name = Path(upload.filename or "file").name
    ext = Path(orig_name).suffix.lower()
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file extension '{ext}'. Allowed: {', '.join(sorted(allowed_exts))}",
        )
    content = upload.file.read()
    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File exceeds 15 MB upload limit.")

    stored_name = f"{uuid.uuid4().hex[:12]}{ext}"

    if settings.supabase_enabled:
        public_url = _upload_to_supabase(
            f"{subdir}/{stored_name}",
            content,
            upload.content_type or "application/octet-stream",
        )
        return orig_name, public_url

    target_dir = settings.upload_path / subdir
    target_dir.mkdir(parents=True, exist_ok=True)
    dest = target_dir / stored_name
    dest.write_bytes(content)
    return orig_name, f"/uploads/{subdir}/{stored_name}"


@router.get("/materials")
def list_materials(session_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(StudyMaterial)
    if session_id:
        q = q.filter(StudyMaterial.session_id == session_id)
    rows = q.order_by(StudyMaterial.created_at.desc()).all()
    return [
        {
            "id": m.id,
            "title": m.title,
            "sessionId": m.session_id,
            "fileName": m.file_name,
            "fileUrl": m.file_url,
            "description": m.description,
            "createdAt": m.created_at.isoformat(),
        }
        for m in rows
    ]


@router.post("/materials", status_code=status.HTTP_201_CREATED)
def upload_material(
    title: str = Form(...),
    sessionId: Optional[str] = Form(default=None),
    description: str = Form(default=""),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    orig_name, file_url = _save_upload(file, "materials", ALLOWED_MATERIAL_EXTS)
    mat = StudyMaterial(
        id=f"mat-{uuid.uuid4().hex[:10]}",
        title=title.strip(),
        session_id=sessionId,
        file_name=orig_name,
        file_url=file_url,
        description=description.strip(),
        uploaded_by=actor.id,
    )
    db.add(mat)
    record_audit(
        db,
        actor=actor,
        action="MATERIAL_UPLOADED",
        resource_type="material",
        resource_id=mat.id,
        details=f"Uploaded study material '{mat.title}' ({orig_name})",
    )
    db.commit()
    db.refresh(mat)
    return {
        "id": mat.id,
        "title": mat.title,
        "sessionId": mat.session_id,
        "fileName": mat.file_name,
        "fileUrl": mat.file_url,
        "description": mat.description,
        "createdAt": mat.created_at.isoformat(),
    }


@router.get("/diagrams")
def list_diagrams(session_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(CircuitDiagram)
    if session_id:
        q = q.filter(CircuitDiagram.session_id == session_id)
    rows = q.order_by(CircuitDiagram.created_at.desc()).all()
    return [
        {
            "id": d.id,
            "title": d.title,
            "sessionId": d.session_id,
            "fileName": d.file_name,
            "imageUrl": d.image_url,
            "description": d.description,
            "createdAt": d.created_at.isoformat(),
        }
        for d in rows
    ]


@router.post("/diagrams", status_code=status.HTTP_201_CREATED)
def upload_diagram(
    title: str = Form(...),
    sessionId: Optional[str] = Form(default=None),
    description: str = Form(default=""),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["faculty", "admin"])),
):
    orig_name, image_url = _save_upload(file, "diagrams", ALLOWED_DIAGRAM_EXTS)
    diag = CircuitDiagram(
        id=f"dgm-{uuid.uuid4().hex[:10]}",
        title=title.strip(),
        session_id=sessionId,
        file_name=orig_name,
        image_url=image_url,
        description=description.strip(),
        uploaded_by=actor.id,
    )
    db.add(diag)
    record_audit(
        db,
        actor=actor,
        action="DIAGRAM_UPLOADED",
        resource_type="diagram",
        resource_id=diag.id,
        details=f"Uploaded circuit diagram '{diag.title}' ({orig_name})",
    )
    db.commit()
    db.refresh(diag)
    return {
        "id": diag.id,
        "title": diag.title,
        "sessionId": diag.session_id,
        "fileName": diag.file_name,
        "imageUrl": diag.image_url,
        "description": diag.description,
        "createdAt": diag.created_at.isoformat(),
    }
