from fastapi import APIRouter, Query

from app.modules.users.schemas import UserProfile
from app.modules.nutrition.schemas import NutritionEstimate
from app.modules.nutrition.service import estimate_nutrition


router = APIRouter(
    prefix="/nutrition",
    tags=["Nutrition"],
)


@router.post(
    "/estimate",
    response_model=NutritionEstimate,
)
def create_nutrition_estimate(
    profile: UserProfile,
    surplus_kcal: int = Query(
        default=250,
        ge=0,
        le=1000,
    ),
    protein_per_kg: float = Query(
        default=1.8,
        ge=0.5,
        le=3.0,
    ),
    fat_calorie_ratio: float = Query(
        default=0.25,
        ge=0.1,
        le=0.5,
    ),
):
    return estimate_nutrition(
        profile=profile,
        surplus_kcal=surplus_kcal,
        protein_per_kg=protein_per_kg,
        fat_calorie_ratio=fat_calorie_ratio,
    )
