from app.core.dependencies import get_db
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from datetime import date

from app.modules.food_logs.schemas import (
    DailyFoodSummary,
    FoodLogCreate,
    FoodLogResponse,
    MealType,
)

from app.modules.food_logs.service import (
    create_food_log,
    get_daily_food_summary,
    get_food_log,
    get_food_logs,
)

router = APIRouter(
    prefix="/food-logs",
    tags=["Food Logs"],
)


@router.post(
    "",
    response_model=FoodLogResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_food_log_endpoint(
    log_data: FoodLogCreate,
    db: Session = Depends(get_db),
):
    food_log = create_food_log(
        db=db,
        log_data=log_data,
    )

    if food_log is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Food not found",
        )

    return food_log

@router.get(
    "",
    response_model=list[FoodLogResponse],
)
def get_food_logs_endpoint(
    target_date: date | None = None,
    meal_type: MealType | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return get_food_logs(
        db=db,
        target_date=target_date,
        meal_type=meal_type,
        skip=skip,
        limit=limit,
    )


@router.get(
    "/daily-summary",
    response_model=DailyFoodSummary,
)
def get_daily_food_summary_endpoint(
    target_date: date,
    db: Session = Depends(get_db),
):
    summary = get_daily_food_summary(
        db=db,
        target_date=target_date,
    )

    return {
        "date": target_date,
        **summary,
    }


@router.get(
    "/{food_log_id}",
    response_model=FoodLogResponse,
)
def get_food_log_endpoint(
    food_log_id: int,
    db: Session = Depends(get_db),
):
    food_log = get_food_log(
        db=db,
        food_log_id=food_log_id,
    )

    if food_log is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Food log not found",
        )

    return food_log
