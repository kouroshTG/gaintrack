from datetime import date, datetime, time, timedelta, timezone

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.modules.weight_tracking.models import WeightLog


def create_weight_log(
    db: Session,
    weight_log: WeightLog,
) -> WeightLog:
    db.add(weight_log)
    db.commit()
    db.refresh(weight_log)

    return weight_log


def get_weight_log_by_id(
    db: Session,
    weight_log_id: int,
) -> WeightLog | None:
    statement = select(WeightLog).where(
        WeightLog.id == weight_log_id
    )

    return db.scalar(statement)


def get_weight_logs(
    db: Session,
    start_date: date | None = None,
    end_date: date | None = None,
    skip: int = 0,
    limit: int = 20,
) -> list[WeightLog]:
    statement = select(WeightLog)

    if start_date is not None:
        start_datetime = datetime.combine(
            start_date,
            time.min,
            tzinfo=timezone.utc,
        )

        statement = statement.where(
            WeightLog.recorded_at >= start_datetime
        )

    if end_date is not None:
        end_datetime = datetime.combine(
            end_date + timedelta(days=1),
            time.min,
            tzinfo=timezone.utc,
        )

        statement = statement.where(
            WeightLog.recorded_at < end_datetime
        )

    statement = (
        statement
        .order_by(
            WeightLog.recorded_at.desc(),
            WeightLog.id.desc(),
        )
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(statement).all())


def get_latest_weight_log(
    db: Session,
) -> WeightLog | None:
    statement = (
        select(WeightLog)
        .order_by(
            WeightLog.recorded_at.desc(),
            WeightLog.id.desc(),
        )
        .limit(1)
    )

    return db.scalar(statement)

def get_weight_progress_data(
    db: Session,
    start_date: date | None = None,
    end_date: date | None = None,
) -> tuple[int, WeightLog | None, WeightLog | None]:

    statement = select(WeightLog)

    if start_date is not None:
        start_datetime = datetime.combine(
            start_date,
            time.min,
            tzinfo=timezone.utc,
        )
        statement = statement.where(
            WeightLog.recorded_at >= start_datetime
        )

    if end_date is not None:
        end_datetime = datetime.combine(
            end_date + timedelta(days=1),
            time.min,
            tzinfo=timezone.utc,
        )
        statement = statement.where(
            WeightLog.recorded_at < end_datetime
        )

    count = db.scalar(
        select(func.count()).select_from(statement.subquery())
    ) or 0

    first_record = db.scalar(
        statement.order_by(
            WeightLog.recorded_at.asc(),
            WeightLog.id.asc(),
        ).limit(1)
    )

    latest_record = db.scalar(
        statement.order_by(
            WeightLog.recorded_at.desc(),
            WeightLog.id.desc(),
        ).limit(1)
    )

    return count, first_record, latest_record
