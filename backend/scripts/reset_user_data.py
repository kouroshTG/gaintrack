"""Remove personal test data while keeping the food catalog intact.

Deletes all food logs, weight logs and user profiles. The foods table is
left untouched because it holds product data, not user data.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import delete, func, select

from app.core.database import SessionLocal
from app.modules.food_logs.models import FoodLog
from app.modules.foods.models import Food
from app.modules.users.models import UserProfileModel
from app.modules.weight_tracking.models import WeightLog


def main() -> None:
    with SessionLocal() as db:
        food_logs = db.execute(delete(FoodLog)).rowcount
        weight_logs = db.execute(delete(WeightLog)).rowcount
        profiles = db.execute(delete(UserProfileModel)).rowcount
        db.commit()

        foods = db.execute(select(func.count()).select_from(Food)).scalar_one()

    print(
        f"Deleted food logs: {food_logs}, "
        f"weight logs: {weight_logs}, "
        f"profiles: {profiles}. "
        f"Foods kept: {foods}"
    )


if __name__ == "__main__":
    main()
