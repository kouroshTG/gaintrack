from datetime import date, datetime, timezone

from sqlalchemy.orm import Session

from app.modules.weight_tracking.models import WeightLog
from app.modules.weight_tracking.repositories.weight_repository import (
    create_weight_log,
    get_latest_weight_log,
    get_weight_logs,
    get_weight_progress_data,
)
from app.modules.weight_tracking.schemas import (
    WeightLogCreate,
    WeightProgress,
)


def create_weight_log_service(
    db: Session,
    data: WeightLogCreate,
) -> WeightLog:
    recorded_at = data.recorded_at

    if recorded_at is None:
        recorded_at = datetime.now(timezone.utc)
    else:
        recorded_at = recorded_at.astimezone(timezone.utc)

    weight_log = WeightLog(
        weight_kg=data.weight_kg,
        recorded_at=recorded_at,
    )

    return create_weight_log(db, weight_log)


def get_weight_logs_service(
    db: Session,
    start_date: date | None = None,
    end_date: date | None = None,
    skip: int = 0,
    limit: int = 20,
) -> list[WeightLog]:
    if (
        start_date is not None
        and end_date is not None
        and start_date > end_date
    ):
        raise ValueError("start_date cannot be after end_date.")

    return get_weight_logs(
        db=db,
        start_date=start_date,
        end_date=end_date,
        skip=skip,
        limit=limit,
    )


def get_latest_weight_log_service(
    db: Session,
) -> WeightLog | None:
    return get_latest_weight_log(db)


def get_weight_progress_service(
    db: Session,
    start_date: date | None = None,
    end_date: date | None = None,
) -> WeightProgress | None:
    if (
        start_date is not None
        and end_date is not None
        and start_date > end_date
    ):
        raise ValueError("start_date cannot be after end_date.")

    total_records, first_record, latest_record = (
        get_weight_progress_data(
            db=db,
            start_date=start_date,
            end_date=end_date,
        )
    )

    if total_records == 0:
        return None

    return WeightProgress(
        first_weight_kg=first_record.weight_kg,
        latest_weight_kg=latest_record.weight_kg,
        weight_change_kg=(
            latest_record.weight_kg - first_record.weight_kg
        ),
        total_records=total_records,
        period_start=first_record.recorded_at,
        period_end=latest_record.recorded_at,
    )
