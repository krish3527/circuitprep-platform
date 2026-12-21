import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.db.seed import seed_initial_data
from app.db.session import Base, SessionLocal, engine
from app.routers import assessments, auth, curriculum, moderation, questions, system, uploads, users


def _ensure_upload_dirs() -> bool:
    if os.getenv("VERCEL"):
        return False
    try:
        settings.upload_path.mkdir(parents=True, exist_ok=True)
        (settings.upload_path / "materials").mkdir(parents=True, exist_ok=True)
        (settings.upload_path / "diagrams").mkdir(parents=True, exist_ok=True)
        return True
    except OSError:
        return False


@asynccontextmanager
async def lifespan(_: FastAPI):
    _ensure_upload_dirs()
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if _ensure_upload_dirs():
    app.mount("/uploads", StaticFiles(directory=str(settings.upload_path)), name="uploads")


@app.get("/health")
def health_check():
    return {"status": "ok", "service": settings.APP_NAME}


api_prefix = settings.API_V1_PREFIX
app.include_router(auth.router, prefix=api_prefix)
app.include_router(users.router, prefix=api_prefix)
app.include_router(system.router, prefix=api_prefix)
app.include_router(curriculum.router, prefix=api_prefix)
app.include_router(questions.router, prefix=api_prefix)
app.include_router(uploads.router, prefix=api_prefix)
app.include_router(assessments.router, prefix=api_prefix)
app.include_router(moderation.router, prefix=api_prefix)
