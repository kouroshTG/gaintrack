
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.modules.users.schemas import (
    UserProfile,
    UserProfileResponse,
)
from app.modules.users.service import (
    get_saved_user_profile,
    save_user_profile,
)

router = APIRouter(prefix="/users", tags=["Users"])


@router.post(
    "/profile",
    response_model=dict,
    status_code=status.HTTP_200_OK,
)
def create_or_update_profile(
    profile: UserProfile,
    db: Session = Depends(get_db),
):
    saved_profile = save_user_profile(db, profile)

    return {
        "message": "Profile saved successfully",
        "profile": UserProfileResponse.model_validate(saved_profile),
    }


@router.get(
    "/profile",
    response_model=UserProfileResponse,
)
def get_profile(
    db: Session = Depends(get_db),
):
    profile = get_saved_user_profile(db)

    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found",
        )

    return profile
