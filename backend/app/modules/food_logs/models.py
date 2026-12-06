from datetime import datetime, timezone

from sqlalchemy import (
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class FoodLog(Base):
    __tablename__ = "food_logs"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    food_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("foods.id", ondelete="SET NULL"),
        nullable=True,
    )

    food_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    quantity_g: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    calories_kcal: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    protein_g: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    carbs_g: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    fat_g: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    meal_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    consumed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
