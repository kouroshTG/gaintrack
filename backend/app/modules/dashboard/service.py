from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.modules.dashboard.schemas import (
    DashboardFoodSummary,
    DashboardNutrition,
    DashboardResponse,
    DashboardWeight,
    MacroSummary,
)
from app.modules.food_logs.service import get_daily_food_summary
from app.modules.nutrition.service import estimate_nutrition
from app.modules.users.schemas import UserProfile
from app.modules.users.service import get_saved_user_profile
from app.modules.weight_tracking.service import (
    get_latest_weight_log_service,
    get_weight_progress_service,
)


def get_dashboard_data(db: Session) -> DashboardResponse | None:
    # 1. Get saved user profile
    saved_profile = get_saved_user_profile(db)

    if saved_profile is None:
        return None

    profile = UserProfile(
        age=saved_profile.age,
        gender=saved_profile.gender,
        height_cm=saved_profile.height_cm,
        current_weight_kg=saved_profile.current_weight_kg,
        target_weight_kg=saved_profile.target_weight_kg,
        activity_level=saved_profile.activity_level,
        goal=saved_profile.goal,
    )

    # 2. Get latest weight
    latest_weight = get_latest_weight_log_service(db)

    if latest_weight is not None:
        nutrition_weight = latest_weight.weight_kg
        nutrition_weight_source = "weight_log"
    else:
        nutrition_weight = profile.current_weight_kg
        nutrition_weight_source = "profile"

    # 3. Use latest weight without modifying saved profile
    nutrition_profile = profile.model_copy(
        update={"current_weight_kg": nutrition_weight}
    )

    nutrition_targets = estimate_nutrition(nutrition_profile)

    # 4. Get today's food summary (UTC)
    today = datetime.now(timezone.utc).date()

    food_summary = get_daily_food_summary(
        db=db,
        target_date=today,
    )

    # 5. Calculate consumed and remaining nutrition
    calories_consumed = food_summary["total_calories_kcal"]

    protein_consumed = food_summary["total_protein_g"]
    carbs_consumed = food_summary["total_carbs_g"]
    fat_consumed = food_summary["total_fat_g"]

    nutrition = DashboardNutrition(
        bmr_kcal=nutrition_targets["bmr_kcal"],
        tdee_kcal=nutrition_targets["tdee_kcal"],
        calorie_surplus_kcal=nutrition_targets["calorie_surplus_kcal"],
        calorie_target_kcal=nutrition_targets["calorie_target_kcal"],
        calories_consumed_kcal=calories_consumed,
        calories_remaining_kcal=(
            nutrition_targets["calorie_target_kcal"]
            - calories_consumed
        ),
        protein=MacroSummary(
            target_g=nutrition_targets["protein_g"],
            consumed_g=protein_consumed,
            remaining_g=(
                nutrition_targets["protein_g"] - protein_consumed
            ),
        ),
        carbs=MacroSummary(
            target_g=nutrition_targets["carbs_g"],
            consumed_g=carbs_consumed,
            remaining_g=(
                nutrition_targets["carbs_g"] - carbs_consumed
            ),
        ),
        fat=MacroSummary(
            target_g=nutrition_targets["fat_g"],
            consumed_g=fat_consumed,
            remaining_g=(
                nutrition_targets["fat_g"] - fat_consumed
            ),
        ),
    )

    # 6. Get weight progress
    weight_progress = get_weight_progress_service(db)

    weight = DashboardWeight(
        latest_weight=latest_weight,
        progress=weight_progress,
        nutrition_weight_kg=nutrition_weight,
        nutrition_weight_source=nutrition_weight_source,
    )

    # 7. Build dashboard response
    return DashboardResponse(
        date=today,
        nutrition=nutrition,
        food_summary=DashboardFoodSummary(
            total_logs=food_summary["total_logs"],
        ),
        weight=weight,
    )
