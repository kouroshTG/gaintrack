
from sqlalchemy.orm import Session

from app.modules.users.models import UserProfileModel
from app.modules.users.repositories.user_repository import (
    create_user_profile,
    get_user_profile,
    update_user_profile,
)
from app.modules.users.schemas import UserProfile


def save_user_profile(
    db: Session,
    profile: UserProfile,
) -> UserProfileModel:
    profile_data = profile.model_dump(mode="json")

    existing_profile = get_user_profile(db)

    if existing_profile is None:
        new_profile = UserProfileModel(**profile_data)

        return create_user_profile(
            db,
            new_profile,
        )

    return update_user_profile(
        db,
        existing_profile,
        profile_data,
    )


def get_saved_user_profile(
    db: Session,
) -> UserProfileModel | None:
    return get_user_profile(db)
