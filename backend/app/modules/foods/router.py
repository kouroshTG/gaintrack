
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.modules.foods.schemas import (
    FoodCreate,
    FoodNutrition,
    FoodResponse,
)
from app.modules.foods.service import (
    calculate_food_nutrition,
    create_food,
    get_food,
    get_foods,
    remove_food,
    search_foods,
    calculate_catalog_food_nutrition,
)


router = APIRouter(
    prefix="/foods",
    tags=["Foods"],
)


@router.post(
    "/calculate",
    response_model=FoodNutrition,
)
def calculate_food(
    food: FoodCreate,
    quantity_g: float = Query(gt=0),
):
    return calculate_food_nutrition(
        food=food,
        quantity_g=quantity_g,
    )


@router.get(
    "/{food_id}/nutrition",
    response_model=FoodNutrition,
)
def calculate_catalog_food(
    food_id: int,
    quantity_g: float = Query(gt=0),
    db: Session = Depends(get_db),
):
    nutrition = calculate_catalog_food_nutrition(
        db=db,
        food_id=food_id,
        quantity_g=quantity_g,
    )

    if nutrition is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Food not found",
        )

    return nutrition

@router.post(
    "",
    response_model=FoodResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_food_endpoint(
    food_data: FoodCreate,
    db: Session = Depends(get_db),
):
    return create_food(db=db, food_data=food_data)


@router.get(
    "/search",
    response_model=list[FoodResponse],
)
def search_foods_endpoint(
    search: str = Query(min_length=1, max_length=100),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return search_foods(
        db=db,
        search_term=search,
        skip=skip,
        limit=limit,
    )

@router.get(
    "",
    response_model=list[FoodResponse],
)
def get_foods_endpoint(
    db: Session = Depends(get_db),
):
    return get_foods(db=db)


@router.get(
    "/{food_id}",
    response_model=FoodResponse,
)
def get_food_endpoint(
    food_id: int,
    db: Session = Depends(get_db),
):
    food = get_food(db=db, food_id=food_id)

    if food is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Food not found",
        )

    return food


@router.delete(
    "/{food_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_food_endpoint(
    food_id: int,
    db: Session = Depends(get_db),
):
    deleted = remove_food(db=db, food_id=food_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Food not found",
        )

    return Response(status_code=status.HTTP_204_NO_CONTENT)
