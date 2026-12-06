
from datetime import datetime, timezone

from pydantic import BaseModel, ConfigDict, Field, model_validator


class WeightLogCreate(BaseModel):
    weight_kg: float = Field(
        gt=0,
        le=500,
        description="Body weight in kilograms",
    )

    recorded_at: datetime | None = None

    @model_validator(mode="after")
    def validate_recorded_at_timezone(self):
        if self.recorded_at is None:
            return self

        if self.recorded_at.tzinfo is None:
            raise ValueError(
                "recorded_at must include timezone information."
            )

        now = datetime.now(timezone.utc)
        recorded_at_utc = self.recorded_at.astimezone(timezone.utc)

        if recorded_at_utc > now:
            raise ValueError(
                "recorded_at cannot be in the future."
            )

        return self


class WeightLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    weight_kg: float
    recorded_at: datetime
    created_at: datetime


class WeightProgress(BaseModel):
    first_weight_kg: float
    latest_weight_kg: float
    weight_change_kg: float
    total_records: int
    period_start: datetime
    period_end: datetime
