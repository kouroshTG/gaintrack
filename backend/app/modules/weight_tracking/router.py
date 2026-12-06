from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.modules.weight_tracking.schemas import (
    WeightLogCreate,
    WeightLogResponse,
    WeightProgress,
)
from app.modules.weight_tracking.service import (
    create_weight_log_service,
    get_latest_weight_log_service,
    get_weight_logs_service,
    get_weight_progress_service,
)


router = APIRouter(
    prefix="/weight-logs",
    tags=["Weight Tracking"],
)


@router.post(
    "",
    response_model=WeightLogResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_weight_log(
    data: WeightLogCreate,
    db: Session = Depends(get_db),
):
    return create_weight_log_service(db, data)


@router.get(
    "",
    response_model=list[WeightLogResponse],
)
def get_weight_logs(
    start_date: date | None = None,
    end_date: date | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    try:
        return get_weight_logs_service(
            db=db,
            start_date=start_date,
            end_date=end_date,
            skip=skip,
            limit=limit,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        )


@router.get(
    "/latest",
    response_model=WeightLogResponse,
)
def get_latest_weight_log(
    db: Session = Depends(get_db),
):
    weight_log = get_latest_weight_log_service(db)

    if weight_log is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No weight records found.",
        )

    return weight_log


@router.get(
    "/progress",
    response_model=WeightProgress,
)
def get_weight_progress(
    start_date: date | None = None,
    end_date: date | None = None,
    db: Session = Depends(get_db),
):
    try:
        progress = get_weight_progress_service(
            db=db,
            start_date=start_date,
            end_date=end_date,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        )

    if progress is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No weight records found in this period.",
        )

    return progress
