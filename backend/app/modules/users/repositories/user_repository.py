
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modules.users.models import UserProfileModel


SINGLE_PROFILE_ID = 1


def get_user_profile(
    db: Session,
) -> UserProfileModel | None:
    statement = select(UserProfileModel).where(
        UserProfileModel.id == SINGLE_PROFILE_ID
    )

    return db.scalar(statement)


def create_user_profile(
    db: Session,
    profile: UserProfileModel,
) -> UserProfileModel:
    profile.id = SINGLE_PROFILE_ID

    db.add(profile)
    db.commit()
    db.refresh(profile)

    return profile


def update_user_profile(
    db: Session,
    existing_profile: UserProfileModel,
    profile_data: dict,
) -> UserProfileModel:
    for field, value in profile_data.items():
        setattr(existing_profile, field, value)

    db.commit()
    db.refresh(existing_profile)

    return existing_profile
