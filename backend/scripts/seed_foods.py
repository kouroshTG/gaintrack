"""Idempotent seed for the GainTrack food catalog.

Nutrition values are approximate figures per 100 g, intended for personal
tracking, not as an authoritative database. Re-running only inserts foods
whose name is not already present.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import select

from app.core.database import SessionLocal
from app.modules.foods.models import Food


FOODS = [
    # Grains and breads
    {"name": "برنج سفید پخته", "calories_kcal": 130, "protein_g": 2.7, "carbs_g": 28.0, "fat_g": 0.3},
    {"name": "برنج قهوه‌ای پخته", "calories_kcal": 123, "protein_g": 2.7, "carbs_g": 25.6, "fat_g": 1.0},
    {"name": "نان سنگک", "calories_kcal": 250, "protein_g": 8.5, "carbs_g": 50.0, "fat_g": 1.5},
    {"name": "نان بربری", "calories_kcal": 280, "protein_g": 8.5, "carbs_g": 55.0, "fat_g": 1.5},
    {"name": "نان لواش", "calories_kcal": 270, "protein_g": 9.0, "carbs_g": 53.0, "fat_g": 1.5},
    {"name": "نان تست", "calories_kcal": 265, "protein_g": 9.0, "carbs_g": 49.0, "fat_g": 3.2},
    {"name": "ماکارونی پخته", "calories_kcal": 158, "protein_g": 5.8, "carbs_g": 31.0, "fat_g": 0.9},
    {"name": "جو دوسر خام", "calories_kcal": 389, "protein_g": 17.0, "carbs_g": 66.0, "fat_g": 7.0},
    {"name": "کینوا پخته", "calories_kcal": 120, "protein_g": 4.4, "carbs_g": 21.0, "fat_g": 1.9},

    # Protein sources
    {"name": "تخم‌مرغ آب‌پز", "calories_kcal": 155, "protein_g": 13.0, "carbs_g": 1.1, "fat_g": 11.0},
    {"name": "سینه مرغ پخته", "calories_kcal": 165, "protein_g": 31.0, "carbs_g": 0.0, "fat_g": 3.6},
    {"name": "ران مرغ پخته", "calories_kcal": 209, "protein_g": 26.0, "carbs_g": 0.0, "fat_g": 11.0},
    {"name": "گوشت گوساله پخته", "calories_kcal": 250, "protein_g": 26.0, "carbs_g": 0.0, "fat_g": 15.0},
    {"name": "گوشت گوسفند پخته", "calories_kcal": 294, "protein_g": 25.0, "carbs_g": 0.0, "fat_g": 21.0},
    {"name": "ماهی قزل‌آلا پخته", "calories_kcal": 168, "protein_g": 22.0, "carbs_g": 0.0, "fat_g": 8.0},
    {"name": "تن ماهی در روغن", "calories_kcal": 200, "protein_g": 22.0, "carbs_g": 0.0, "fat_g": 12.0},
    {"name": "عدس پخته", "calories_kcal": 116, "protein_g": 9.0, "carbs_g": 20.0, "fat_g": 0.4},
    {"name": "لوبیا چیتی پخته", "calories_kcal": 143, "protein_g": 9.0, "carbs_g": 26.0, "fat_g": 0.5},
    {"name": "نخود پخته", "calories_kcal": 164, "protein_g": 8.9, "carbs_g": 27.0, "fat_g": 2.6},

    # Dairy
    {"name": "پنیر سفید", "calories_kcal": 264, "protein_g": 14.0, "carbs_g": 4.0, "fat_g": 21.0},
    {"name": "ماست ساده", "calories_kcal": 61, "protein_g": 3.5, "carbs_g": 4.7, "fat_g": 3.3},
    {"name": "ماست یونانی", "calories_kcal": 97, "protein_g": 9.0, "carbs_g": 3.9, "fat_g": 5.0},
    {"name": "شیر پرچرب", "calories_kcal": 61, "protein_g": 3.2, "carbs_g": 4.8, "fat_g": 3.3},
    {"name": "شیر کم‌چرب", "calories_kcal": 42, "protein_g": 3.4, "carbs_g": 5.0, "fat_g": 1.0},
    {"name": "کره", "calories_kcal": 717, "protein_g": 0.9, "carbs_g": 0.1, "fat_g": 81.0},

    # Fruits
    {"name": "سیب", "calories_kcal": 52, "protein_g": 0.3, "carbs_g": 14.0, "fat_g": 0.2},
    {"name": "موز", "calories_kcal": 89, "protein_g": 1.1, "carbs_g": 23.0, "fat_g": 0.3},
    {"name": "پرتقال", "calories_kcal": 47, "protein_g": 0.9, "carbs_g": 12.0, "fat_g": 0.1},
    {"name": "خرما", "calories_kcal": 282, "protein_g": 2.5, "carbs_g": 75.0, "fat_g": 0.4},
    {"name": "انگور", "calories_kcal": 69, "protein_g": 0.7, "carbs_g": 18.0, "fat_g": 0.2},

    # Nuts and fats
    {"name": "گردو", "calories_kcal": 654, "protein_g": 15.0, "carbs_g": 14.0, "fat_g": 65.0},
    {"name": "بادام", "calories_kcal": 579, "protein_g": 21.0, "carbs_g": 22.0, "fat_g": 50.0},
    {"name": "پسته", "calories_kcal": 560, "protein_g": 20.0, "carbs_g": 28.0, "fat_g": 45.0},
    {"name": "بادام‌زمینی", "calories_kcal": 567, "protein_g": 26.0, "carbs_g": 16.0, "fat_g": 49.0},
    {"name": "روغن زیتون", "calories_kcal": 884, "protein_g": 0.0, "carbs_g": 0.0, "fat_g": 100.0},

    # Vegetables
    {"name": "گوجه‌فرنگی", "calories_kcal": 18, "protein_g": 0.9, "carbs_g": 3.9, "fat_g": 0.2},
    {"name": "خیار", "calories_kcal": 15, "protein_g": 0.7, "carbs_g": 3.6, "fat_g": 0.1},
    {"name": "کاهو", "calories_kcal": 15, "protein_g": 1.4, "carbs_g": 2.9, "fat_g": 0.2},
    {"name": "هویج", "calories_kcal": 41, "protein_g": 0.9, "carbs_g": 10.0, "fat_g": 0.2},
    {"name": "سیب‌زمینی پخته", "calories_kcal": 87, "protein_g": 2.0, "carbs_g": 20.0, "fat_g": 0.1},
    {"name": "پیاز", "calories_kcal": 40, "protein_g": 1.1, "carbs_g": 9.0, "fat_g": 0.1},

    # Common prepared dishes (approximate)
    {"name": "کباب کوبیده", "calories_kcal": 250, "protein_g": 20.0, "carbs_g": 3.0, "fat_g": 17.0},
    {"name": "جوجه کباب", "calories_kcal": 180, "protein_g": 28.0, "carbs_g": 2.0, "fat_g": 6.0},
    {"name": "قورمه سبزی", "calories_kcal": 120, "protein_g": 8.0, "carbs_g": 6.0, "fat_g": 7.0},
    {"name": "قیمه", "calories_kcal": 130, "protein_g": 8.0, "carbs_g": 8.0, "fat_g": 8.0},
    {"name": "آش رشته", "calories_kcal": 90, "protein_g": 4.0, "carbs_g": 13.0, "fat_g": 2.0},
    {"name": "سوپ جو", "calories_kcal": 60, "protein_g": 3.0, "carbs_g": 9.0, "fat_g": 1.5},
    {"name": "املت", "calories_kcal": 154, "protein_g": 10.0, "carbs_g": 2.0, "fat_g": 11.0},
    {"name": "کوکو سبزی", "calories_kcal": 200, "protein_g": 7.0, "carbs_g": 8.0, "fat_g": 15.0},
    {"name": "حمص", "calories_kcal": 166, "protein_g": 7.9, "carbs_g": 14.0, "fat_g": 9.6},

    # Sweets and drinks
    {"name": "عسل", "calories_kcal": 304, "protein_g": 0.3, "carbs_g": 82.0, "fat_g": 0.0},
    {"name": "شکلات تلخ", "calories_kcal": 598, "protein_g": 7.8, "carbs_g": 46.0, "fat_g": 43.0},
    {"name": "بستنی", "calories_kcal": 207, "protein_g": 3.5, "carbs_g": 24.0, "fat_g": 11.0},
    {"name": "نوشابه", "calories_kcal": 41, "protein_g": 0.0, "carbs_g": 10.6, "fat_g": 0.0},
    {"name": "آب‌میوه پرتقال", "calories_kcal": 45, "protein_g": 0.7, "carbs_g": 10.4, "fat_g": 0.2},
]


def main() -> None:
    inserted = 0
    skipped = 0

    with SessionLocal() as db:
        existing = {
            name for (name,) in db.execute(select(Food.name)).all()
        }

        for item in FOODS:
            if item["name"] in existing:
                skipped += 1
                continue

            db.add(Food(**item))
            existing.add(item["name"])
            inserted += 1

        db.commit()

    print(
        f"Foods inserted: {inserted}, "
        f"skipped (already present): {skipped}, "
        f"total defined: {len(FOODS)}"
    )


if __name__ == "__main__":
    main()
