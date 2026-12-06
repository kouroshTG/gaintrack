
from datetime import date, datetime, timezone
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, model_validator


class MealType(str, Enum):
    BREAKFAST = "breakfast"
    LUNCH = "lunch"
    DINNER = "dinner"
    SNACK = "snack"


class FoodLogCreate(BaseModel):
    food_id: int = Field(gt=0)
    quantity_g: float = Field(gt=0)
    meal_type: MealType
    consumed_at: datetime | None = None

    @model_validator(mode="after")
    def validate_consumed_at(self):
        if self.consumed_at is None:
            return self

        if self.consumed_at.tzinfo is None:
            raise ValueError(
                "consumed_at must include timezone information."
            )

        consumed_at_utc = self.consumed_at.astimezone(timezone.utc)
        now = datetime.now(timezone.utc)

        if consumed_at_utc > now:
            raise ValueError(
                "consumed_at cannot be in the future."
            )

        return self


class FoodLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    food_id: int | None
    food_name: str
    quantity_g: float
    calories_kcal: float
    protein_g: float
    carbs_g: float
    fat_g: float
    meal_type: MealType
    consumed_at: datetime


class DailyFoodSummary(BaseModel):
    date: date
    total_calories_kcal: float
    total_protein_g: float
    total_carbs_g: float
    total_fat_g: float
    total_logs: int
