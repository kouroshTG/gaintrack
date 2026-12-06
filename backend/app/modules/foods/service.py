from sqlalchemy.orm import Session

from app.modules.foods.repositories import food_repository
from app.modules.foods.schemas import FoodCreate, FoodNutrition

from app.modules.foods.models import Food

def calculate_food_nutrition(
    food: FoodCreate,
    quantity_g: float,
) -> FoodNutrition:
    """
    Calculate nutritional values based on food quantity.
    Food nutritional values are defined per 100 grams.
    """
    if quantity_g <= 0:
        raise ValueError("Food quantity must be greater than zero.")

    multiplier = quantity_g / 100

    return FoodNutrition(
        food_name=food.name,
        quantity_g=quantity_g,
        calories_kcal=round(food.calories_kcal * multiplier, 2),
        protein_g=round(food.protein_g * multiplier, 2),
        carbs_g=round(food.carbs_g * multiplier, 2),
        fat_g=round(food.fat_g * multiplier, 2),
    )


def create_food(db: Session, food_data: FoodCreate):
    return food_repository.create_food(
        db=db,
        food_data=food_data,
    )


def get_food(db: Session, food_id: int):
    return food_repository.get_food_by_id(
        db=db,
        food_id=food_id,
    )

def calculate_catalog_food_nutrition(
    db: Session,
    food_id: int,
    quantity_g: float,
) -> FoodNutrition | None:
    food = get_food(db=db, food_id=food_id)

    if food is None:
        return None

    return calculate_food_nutrition(
        food=food,
        quantity_g=quantity_g,
    )

def get_foods(db: Session):
    return food_repository.get_all_foods(db=db)


def search_foods(
    db: Session,
    search_term: str,
    skip: int = 0,
    limit: int = 20,
):
    return food_repository.search_foods(
        db=db,
        search_term=search_term,
        skip=skip,
        limit=limit,
    )


def remove_food(db: Session, food_id: int) -> bool:
    food = get_food(db=db, food_id=food_id)

    if food is None:
        return False

    food_repository.delete_food(db=db, food=food)
    return True
