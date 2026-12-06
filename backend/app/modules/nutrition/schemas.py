from pydantic import BaseModel, Field


class NutritionEstimate(BaseModel):
    bmr_kcal: int = Field(
        description="Estimated basal metabolic rate"
    )

    tdee_kcal: int = Field(
        description="Estimated total daily energy expenditure"
    )

    calorie_surplus_kcal: int = Field(
        description="Daily calorie surplus applied to the target"
    )

    calorie_target_kcal: int = Field(
        description="Daily calorie target"
    )

    protein_g: int = Field(
        description="Daily protein target in grams"
    )

    fat_g: int = Field(
        description="Daily fat target in grams"
    )

    carbs_g: int = Field(
        description="Daily carbohydrate target in grams"
    )
