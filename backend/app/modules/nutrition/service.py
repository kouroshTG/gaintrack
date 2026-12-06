from app.modules.users.schemas import (
    ActivityLevel,
    FitnessGoal,
    Gender,
    UserProfile,
)


ACTIVITY_FACTORS = {
    ActivityLevel.SEDENTARY: 1.2,
    ActivityLevel.LIGHT: 1.375,
    ActivityLevel.MODERATE: 1.55,
    ActivityLevel.ACTIVE: 1.725,
    ActivityLevel.VERY_ACTIVE: 1.9,
}

DEFAULT_PROTEIN_PER_KG = 1.8
DEFAULT_FAT_CALORIE_RATIO = 0.25


def calculate_bmr(profile: UserProfile) -> float:
    """
    Calculate Basal Metabolic Rate using the
    Mifflin-St Jeor equation.
    """

    weight = profile.current_weight_kg
    height = profile.height_cm
    age = profile.age

    if profile.gender == Gender.MALE:
        return (10 * weight) + (6.25 * height) - (5 * age) + 5

    return (10 * weight) + (6.25 * height) - (5 * age) - 161


def calculate_tdee(
    bmr: float,
    activity_level: ActivityLevel,
) -> float:
    """
    Calculate Total Daily Energy Expenditure.
    """

    activity_factor = ACTIVITY_FACTORS[activity_level]

    return bmr * activity_factor


def calculate_calorie_target(
    tdee: float,
    goal: FitnessGoal,
    surplus_kcal: int = 250,
) -> tuple[int, int]:
    """
    Calculate daily calorie target based on fitness goal.
    """

    if goal in (FitnessGoal.WEIGHT_GAIN, FitnessGoal.MUSCLE_GAIN):
        applied_surplus = surplus_kcal
    else:
        applied_surplus = 0

    calorie_target = round(tdee + applied_surplus)

    return applied_surplus, calorie_target


def calculate_macros(
    current_weight_kg: float,
    calorie_target: int,
    protein_per_kg: float = DEFAULT_PROTEIN_PER_KG,
    fat_calorie_ratio: float = DEFAULT_FAT_CALORIE_RATIO,
) -> dict:
    """
    Calculate daily protein, fat, and carbohydrate targets.

    Protein: grams per kg of body weight.
    Fat: percentage of daily calorie target.
    Carbs: remaining calories after protein and fat.
    """

    protein_g = current_weight_kg * protein_per_kg

    fat_calories = calorie_target * fat_calorie_ratio
    fat_g = fat_calories / 9

    remaining_calories = (
        calorie_target
        - (protein_g * 4)
        - fat_calories
    )

    if remaining_calories < 0:
        raise ValueError(
            "Calorie target is too low for the selected macro settings."
        )

    carbs_g = remaining_calories / 4

    return {
        "protein_g": round(protein_g),
        "fat_g": round(fat_g),
        "carbs_g": round(carbs_g),
    }

def estimate_nutrition(
    profile: UserProfile,
    surplus_kcal: int = 250,
    protein_per_kg: float = DEFAULT_PROTEIN_PER_KG,
    fat_calorie_ratio: float = DEFAULT_FAT_CALORIE_RATIO,
) -> dict:
    """
    Calculate BMR, TDEE, calorie target, and daily macros.
    """

    bmr = calculate_bmr(profile)

    tdee = calculate_tdee(
        bmr=bmr,
        activity_level=profile.activity_level,
    )

    applied_surplus, calorie_target = calculate_calorie_target(
        tdee=tdee,
        goal=profile.goal,
        surplus_kcal=surplus_kcal,
    )

    macros = calculate_macros(
        current_weight_kg=profile.current_weight_kg,
        calorie_target=calorie_target,
        protein_per_kg=protein_per_kg,
        fat_calorie_ratio=fat_calorie_ratio,
    )

    return {
        "bmr_kcal": round(bmr),
        "tdee_kcal": round(tdee),
        "calorie_surplus_kcal": applied_surplus,
        "calorie_target_kcal": calorie_target,
        **macros,
    }
