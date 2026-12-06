from datetime import date

from pydantic import BaseModel

from app.modules.weight_tracking.schemas import (
    WeightLogResponse,
    WeightProgress,
)


class MacroSummary(BaseModel):
    target_g: float
    consumed_g: float
    remaining_g: float


class DashboardNutrition(BaseModel):
    bmr_kcal: int
    tdee_kcal: int
    calorie_surplus_kcal: int

    calorie_target_kcal: int
    calories_consumed_kcal: float
    calories_remaining_kcal: float

    protein: MacroSummary
    carbs: MacroSummary
    fat: MacroSummary


class DashboardFoodSummary(BaseModel):
    total_logs: int


class DashboardWeight(BaseModel):
    latest_weight: WeightLogResponse | None
    progress: WeightProgress | None

    nutrition_weight_kg: float
    nutrition_weight_source: str


class DashboardResponse(BaseModel):
    date: date
    nutrition: DashboardNutrition
    food_summary: DashboardFoodSummary
    weight: DashboardWeight
