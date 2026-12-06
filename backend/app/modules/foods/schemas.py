
from pydantic import BaseModel, ConfigDict, Field


class FoodCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    calories_kcal: float = Field(ge=0)
    protein_g: float = Field(ge=0)
    carbs_g: float = Field(ge=0)
    fat_g: float = Field(ge=0)


class FoodResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    calories_kcal: float
    protein_g: float
    carbs_g: float
    fat_g: float


class FoodNutrition(BaseModel):
    food_name: str
    quantity_g: float = Field(gt=0)
    calories_kcal: float
    protein_g: float
    carbs_g: float
    fat_g: float
