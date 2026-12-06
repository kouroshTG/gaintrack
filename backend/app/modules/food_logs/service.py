
from datetime import date, datetime, timezone

from sqlalchemy.orm import Session

from app.modules.food_logs.models import FoodLog
from app.modules.food_logs.repositories import food_log_repository
from app.modules.food_logs.schemas import FoodLogCreate
from app.modules.foods.service import calculate_food_nutrition, get_food


def create_food_log(
    db: Session,
    log_data: FoodLogCreate,
) -> FoodLog | None:
    food = get_food(
        db=db,
        food_id=log_data.food_id,
    )

    if food is None:
        return None

    nutrition = calculate_food_nutrition(
        food=food,
        quantity_g=log_data.quantity_g,
    )

    consumed_at = (
        log_data.consumed_at.astimezone(timezone.utc)
        if log_data.consumed_at is not None
        else datetime.now(timezone.utc)
    )

    food_log = FoodLog(
        food_id=food.id,
        food_name=nutrition.food_name,
        quantity_g=nutrition.quantity_g,
        calories_kcal=nutrition.calories_kcal,
        protein_g=nutrition.protein_g,
        carbs_g=nutrition.carbs_g,
        fat_g=nutrition.fat_g,
        meal_type=log_data.meal_type.value,
        consumed_at=consumed_at,
    )

    return food_log_repository.create_food_log(
        db=db,
        food_log=food_log,
    )


def get_food_log(
    db: Session,
    food_log_id: int,
) -> FoodLog | None:
    return food_log_repository.get_food_log_by_id(
        db=db,
        food_log_id=food_log_id,
    )


def get_food_logs(
    db: Session,
    target_date: date | None = None,
    meal_type: str | None = None,
    skip: int = 0,
    limit: int = 20,
) -> list[FoodLog]:
    return food_log_repository.get_food_logs(
        db=db,
        target_date=target_date,
        meal_type=meal_type,
        skip=skip,
        limit=limit,
    )


def get_daily_food_summary(
    db: Session,
    target_date: date,
) -> dict:
    return food_log_repository.get_daily_food_summary(
        db=db,
        target_date=target_date,
    )
