import pytest

from app.modules.foods.schemas import FoodCreate
from app.modules.foods.service import calculate_food_nutrition


def create_chicken():
    return FoodCreate(
        name="Chicken Breast",
        calories_kcal=165,
        protein_g=31,
        carbs_g=0,
        fat_g=3.6,
    )


def test_calculate_food_nutrition_100g():
    food = create_chicken()

    result = calculate_food_nutrition(food, 100)

    assert result.calories_kcal == 165
    assert result.protein_g == 31
    assert result.carbs_g == 0
    assert result.fat_g == 3.6


def test_calculate_food_nutrition_150g():
    food = create_chicken()

    result = calculate_food_nutrition(food, 150)

    assert result.calories_kcal == 247.5
    assert result.protein_g == 46.5
    assert result.carbs_g == 0
    assert result.fat_g == 5.4


def test_calculate_food_nutrition_50g():
    food = create_chicken()

    result = calculate_food_nutrition(food, 50)

    assert result.calories_kcal == 82.5
    assert result.protein_g == 15.5
    assert result.fat_g == 1.8


def test_zero_quantity_raises_error():
    food = create_chicken()

    with pytest.raises(ValueError):
        calculate_food_nutrition(food, 0)


def test_negative_quantity_raises_error():
    food = create_chicken()

    with pytest.raises(ValueError):
        calculate_food_nutrition(food, -50)
