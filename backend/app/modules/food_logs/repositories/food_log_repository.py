from datetime import date, datetime, time, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.modules.food_logs.models import FoodLog


def create_food_log(
    db: Session,
    food_log: FoodLog,
) -> FoodLog:
    db.add(food_log)
    db.commit()
    db.refresh(food_log)

    return food_log


def get_food_log_by_id(
    db: Session,
    food_log_id: int,
) -> FoodLog | None:
    statement = select(FoodLog).where(
        FoodLog.id == food_log_id
    )

    return db.scalar(statement)

def get_food_logs(
    db: Session,
    target_date: date | None = None,
    meal_type: str | None = None,
    skip: int = 0,
    limit: int = 20,
) -> list[FoodLog]:
    statement = select(FoodLog)

    if target_date is not None:
        start_datetime = datetime.combine(
            target_date,
            time.min,
            tzinfo=timezone.utc,
        )

        end_datetime = start_datetime + timedelta(days=1)

        statement = statement.where(
            FoodLog.consumed_at >= start_datetime,
            FoodLog.consumed_at < end_datetime,
        )

    if meal_type is not None:
        statement = statement.where(
            FoodLog.meal_type == meal_type
        )

    statement = (
        statement
        .order_by(
            FoodLog.consumed_at.desc(),
            FoodLog.id.desc(),
        )
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(statement).all())


def get_daily_food_summary(
    db: Session,
    target_date: date,
) -> dict:
    start_datetime = datetime.combine(
        target_date,
        time.min,
        tzinfo=timezone.utc,
    )

    end_datetime = start_datetime + timedelta(days=1)

    statement = select(
        func.coalesce(func.sum(FoodLog.calories_kcal), 0).label(
            "total_calories_kcal"
        ),
        func.coalesce(func.sum(FoodLog.protein_g), 0).label(
            "total_protein_g"
        ),
        func.coalesce(func.sum(FoodLog.carbs_g), 0).label(
            "total_carbs_g"
        ),
        func.coalesce(func.sum(FoodLog.fat_g), 0).label(
            "total_fat_g"
        ),
        func.count(FoodLog.id).label("total_logs"),
    ).where(
        FoodLog.consumed_at >= start_datetime,
        FoodLog.consumed_at < end_datetime,
    )

    result = db.execute(statement).one()

    return {
        "total_calories_kcal": round(result.total_calories_kcal, 2),
        "total_protein_g": round(result.total_protein_g, 2),
        "total_carbs_g": round(result.total_carbs_g, 2),
        "total_fat_g": round(result.total_fat_g, 2),
        "total_logs": result.total_logs,
    }
