from app.modules.users.schemas import (
    ActivityLevel,
    FitnessGoal,
    Gender,
    UserProfile,
)

from app.modules.nutrition.service import (
    calculate_bmr,
    calculate_tdee,
    calculate_calorie_target,
    calculate_macros,
    estimate_nutrition,
)


def create_male_profile():
    return UserProfile(
        age=21,
        gender=Gender.MALE,
        height_cm=192,
        current_weight_kg=60,
        target_weight_kg=75,
        activity_level=ActivityLevel.MODERATE,
        goal=FitnessGoal.WEIGHT_GAIN,
    )


def test_calculate_bmr_for_male():
    profile = create_male_profile()

    assert calculate_bmr(profile) == 1700


def test_calculate_bmr_for_female():
    profile = UserProfile(
        age=21,
        gender=Gender.FEMALE,
        height_cm=192,
        current_weight_kg=60,
        target_weight_kg=75,
        activity_level=ActivityLevel.MODERATE,
        goal=FitnessGoal.WEIGHT_GAIN,
    )

    assert calculate_bmr(profile) == 1534


def test_calculate_tdee():
    assert calculate_tdee(
        bmr=1700,
        activity_level=ActivityLevel.MODERATE,
    ) == 2635


def test_calculate_calorie_target_for_weight_gain():
    surplus, target = calculate_calorie_target(
        tdee=2635,
        goal=FitnessGoal.WEIGHT_GAIN,
        surplus_kcal=250,
    )

    assert surplus == 250
    assert target == 2885


def test_calculate_calorie_target_for_maintenance():
    surplus, target = calculate_calorie_target(
        tdee=2635,
        goal=FitnessGoal.MAINTENANCE,
        surplus_kcal=250,
    )

    assert surplus == 0
    assert target == 2635


def test_calculate_macros():
    result = calculate_macros(
        current_weight_kg=60,
        calorie_target=2885,
    )

    assert result == {
        "protein_g": 108,
        "fat_g": 80,
        "carbs_g": 433,
    }


def test_calculate_macros_with_custom_settings():
    result = calculate_macros(
        current_weight_kg=60,
        calorie_target=2885,
        protein_per_kg=2.0,
        fat_calorie_ratio=0.30,
    )

    assert result == {
	    "protein_g": 120,
	    "fat_g": 96,
	    "carbs_g": 385,
	}


def test_calculate_macros_rejects_impossible_target():
    try:
        calculate_macros(
            current_weight_kg=100,
            calorie_target=100,
        )
    except ValueError as error:
        assert str(error) == (
            "Calorie target is too low for the selected macro settings."
        )
    else:
        assert False, "Expected ValueError was not raised"


def test_estimate_nutrition():
    profile = create_male_profile()

    result = estimate_nutrition(
        profile=profile,
        surplus_kcal=300,
    )

    assert result == {
        "bmr_kcal": 1700,
        "tdee_kcal": 2635,
        "calorie_surplus_kcal": 300,
        "calorie_target_kcal": 2935,
        "protein_g": 108,
        "fat_g": 82,
        "carbs_g": 442,
    }
def test_estimate_nutrition_with_custom_settings():
    profile = create_male_profile()

    result = estimate_nutrition(
        profile=profile,
        surplus_kcal=250,
        protein_per_kg=2.0,
        fat_calorie_ratio=0.30,
    )

    assert result == {
        "bmr_kcal": 1700,
        "tdee_kcal": 2635,
        "calorie_surplus_kcal": 250,
        "calorie_target_kcal": 2885,
        "protein_g": 120,
        "fat_g": 96,
        "carbs_g": 385,
    }
