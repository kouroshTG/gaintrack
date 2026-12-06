
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modules.foods.models import Food
from app.modules.foods.schemas import FoodCreate


def create_food(db: Session, food_data: FoodCreate) -> Food:
    food = Food(
        name=food_data.name,
        calories_kcal=food_data.calories_kcal,
        protein_g=food_data.protein_g,
        carbs_g=food_data.carbs_g,
        fat_g=food_data.fat_g,
    )

    db.add(food)
    db.commit()
    db.refresh(food)

    return food


def get_food_by_id(db: Session, food_id: int) -> Food | None:
    statement = select(Food).where(Food.id == food_id)

    return db.scalar(statement)


def get_all_foods(db: Session) -> list[Food]:
    statement = select(Food).order_by(Food.id)

    return list(db.scalars(statement).all())


def search_foods(
    db: Session,
    search_term: str,
    skip: int = 0,
    limit: int = 20,
) -> list[Food]:
    statement = (
        select(Food)
        .where(Food.name.ilike(f"%{search_term}%"))
        .order_by(Food.name, Food.id)
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(statement).all())

def delete_food(db: Session, food: Food) -> None:
    db.delete(food)
    db.commit()
