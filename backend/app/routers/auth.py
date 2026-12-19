from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import get_current_user, record_audit
from app.core.security import create_access_token, verify_password
from app.db.models import User
from app.db.session import get_db
from app.schemas.schemas import ForgotPasswordRequest, LoginRequest, TokenResponse, UserOut

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid SRM email or password.",
        )

    if user.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated. Contact the department administrator.",
        )

    if user.role != payload.role:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"This account is registered as '{user.role}', not '{payload.role}'.",
        )

    ttl = timedelta(days=7) if payload.remember_me else timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    token = create_access_token({"sub": user.id, "role": user.role, "email": user.email}, expires_delta=ttl)

    record_audit(
        db,
        actor=user,
        action="USER_LOGIN",
        resource_type="user",
        resource_id=user.id,
        details=f"Signed in to {user.role} portal",
    )
    db.commit()

    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if user:
        record_audit(
            db,
            actor=user,
            action="PASSWORD_RESET_REQUESTED",
            resource_type="user",
            resource_id=user.id,
            details=f"Password reset requested for {payload.email}",
        )
        db.commit()
    return {
        "accepted": True,
        "message": f"If {payload.email} is registered, password recovery instructions have been queued.",
    }


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/logout")
def logout(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    record_audit(
        db,
        actor=current_user,
        action="USER_LOGOUT",
        resource_type="user",
        resource_id=current_user.id,
        details="Signed out",
    )
    db.commit()
    return {"loggedOut": True}
