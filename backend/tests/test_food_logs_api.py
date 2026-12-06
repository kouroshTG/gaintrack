
from datetime import datetime, timezone, timedelta

from app.modules.foods.models import Food

def create_chicken_payload():
    return {
        "name": "Chicken Breast",
        "calories_kcal": 165,
        "protein_g": 31,
        "carbs_g": 0,
        "fat_g": 3.6,
    }


def create_food(client):
    response = client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    assert response.status_code == 201
    return response.json()


def create_food_log_payload(food_id):
    return {
        "food_id": food_id,
        "quantity_g": 150,
        "meal_type": "lunch",
    }


def test_create_food_log(client):
    food = create_food(client)

    response = client.post(
        "/api/v1/food-logs",
        json=create_food_log_payload(food["id"]),
    )

    assert response.status_code == 201

    data = response.json()

    assert data["food_id"] == food["id"]
    assert data["food_name"] == "Chicken Breast"
    assert data["quantity_g"] == 150
    assert data["calories_kcal"] == 247.5
    assert data["protein_g"] == 46.5
    assert data["carbs_g"] == 0
    assert data["fat_g"] == 5.4
    assert data["meal_type"] == "lunch"
    assert data["consumed_at"] is not None


def test_get_all_food_logs(client):
    food = create_food(client)

    client.post(
        "/api/v1/food-logs",
        json=create_food_log_payload(food["id"]),
    )

    response = client.get("/api/v1/food-logs")

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_get_food_log_by_id(client):
    food = create_food(client)

    create_response = client.post(
        "/api/v1/food-logs",
        json=create_food_log_payload(food["id"]),
    )

    food_log_id = create_response.json()["id"]

    response = client.get(
        f"/api/v1/food-logs/{food_log_id}"
    )

    assert response.status_code == 200
    assert response.json()["id"] == food_log_id


def test_get_nonexistent_food_log(client):
    response = client.get("/api/v1/food-logs/999")

    assert response.status_code == 404


def test_create_food_log_with_nonexistent_food(client):
    response = client.post(
        "/api/v1/food-logs",
        json=create_food_log_payload(999),
    )

    assert response.status_code == 404


def test_create_food_log_with_invalid_quantity(client):
    food = create_food(client)

    payload = create_food_log_payload(food["id"])
    payload["quantity_g"] = 0

    response = client.post(
        "/api/v1/food-logs",
        json=payload,
    )

    assert response.status_code == 422


def test_create_food_log_with_invalid_meal_type(client):
    food = create_food(client)

    payload = create_food_log_payload(food["id"])
    payload["meal_type"] = "midnight_meal"

    response = client.post(
        "/api/v1/food-logs",
        json=payload,
    )

    assert response.status_code == 422

def test_food_log_snapshot_is_preserved_after_food_deletion(client):
    food = create_food(client)

    log_response = client.post(
        "/api/v1/food-logs",
        json=create_food_log_payload(food["id"]),
    )

    food_log_id = log_response.json()["id"]

    delete_response = client.delete(
        f"/api/v1/foods/{food['id']}"
    )

    assert delete_response.status_code == 204

    log_response = client.get(
        f"/api/v1/food-logs/{food_log_id}"
    )

    assert log_response.status_code == 200

    data = log_response.json()

    assert data["food_id"] is None
    assert data["food_name"] == "Chicken Breast"
    assert data["calories_kcal"] == 247.5
    assert data["protein_g"] == 46.5

def test_food_log_snapshot_is_preserved_after_food_update(
    client,
    db_session,
):
    food = create_food(client)

    log_response = client.post(
        "/api/v1/food-logs",
        json=create_food_log_payload(food["id"]),
    )

    assert log_response.status_code == 201

    food_log_id = log_response.json()["id"]

    # Update the original food directly in the database.
    original_food = db_session.get(Food, food["id"])

    original_food.name = "Updated Chicken Breast"
    original_food.calories_kcal = 200
    original_food.protein_g = 40
    original_food.carbs_g = 0
    original_food.fat_g = 5

    db_session.commit()

    # Retrieve the original food log.
    log_response = client.get(
        f"/api/v1/food-logs/{food_log_id}"
    )

    assert log_response.status_code == 200

    data = log_response.json()

    assert data["food_name"] == "Chicken Breast"
    assert data["calories_kcal"] == 247.5
    assert data["protein_g"] == 46.5
    assert data["fat_g"] == 5.4

def test_get_daily_food_summary(client):
    food = create_food(client)

    first_payload = create_food_log_payload(food["id"])
    first_payload["quantity_g"] = 100
    first_payload["consumed_at"] = "2026-11-30T08:00:00Z"

    second_payload = create_food_log_payload(food["id"])
    second_payload["quantity_g"] = 200
    second_payload["consumed_at"] = "2026-11-30T14:00:00Z"

    first_response = client.post(
        "/api/v1/food-logs",
        json=first_payload,
    )

    second_response = client.post(
        "/api/v1/food-logs",
        json=second_payload,
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 201

    response = client.get(
        "/api/v1/food-logs/daily-summary",
        params={"target_date": "2026-11-30"},
    )

    assert response.status_code == 200

    data = response.json()

    assert data["date"] == "2026-11-30"
    assert data["total_calories_kcal"] == 495
    assert data["total_protein_g"] == 93
    assert data["total_carbs_g"] == 0
    assert data["total_fat_g"] == 10.8
    assert data["total_logs"] == 2


def test_get_daily_food_summary_without_logs(client):
    response = client.get(
        "/api/v1/food-logs/daily-summary",
        params={"target_date": "2026-11-29"},
    )

    assert response.status_code == 200

    data = response.json()

    assert data["date"] == "2026-11-29"
    assert data["total_calories_kcal"] == 0
    assert data["total_protein_g"] == 0
    assert data["total_carbs_g"] == 0
    assert data["total_fat_g"] == 0
    assert data["total_logs"] == 0

def test_daily_food_summary_separates_different_days(client):
    food = create_food(client)

    first_payload = create_food_log_payload(food["id"])
    first_payload["quantity_g"] = 100
    first_payload["consumed_at"] = "2026-11-29T12:00:00Z"

    second_payload = create_food_log_payload(food["id"])
    second_payload["quantity_g"] = 200
    second_payload["consumed_at"] = "2026-11-30T12:00:00Z"

    client.post("/api/v1/food-logs", json=first_payload)
    client.post("/api/v1/food-logs", json=second_payload)

    first_day_response = client.get(
        "/api/v1/food-logs/daily-summary",
        params={"target_date": "2026-11-29"},
    )

    second_day_response = client.get(
        "/api/v1/food-logs/daily-summary",
        params={"target_date": "2026-11-30"},
    )

    assert first_day_response.status_code == 200
    assert second_day_response.status_code == 200

    first_day = first_day_response.json()
    second_day = second_day_response.json()

    assert first_day["total_calories_kcal"] == 165
    assert first_day["total_logs"] == 1

    assert second_day["total_calories_kcal"] == 330
    assert second_day["total_logs"] == 1


def test_get_daily_food_summary_with_invalid_date(client):
    response = client.get(
        "/api/v1/food-logs/daily-summary",
        params={"target_date": "invalid-date"},
    )

    assert response.status_code == 422

def test_get_food_logs_by_date(client):
    food = create_food(client)

    first_payload = create_food_log_payload(food["id"])
    first_payload["quantity_g"] = 100
    first_payload["consumed_at"] = "2026-11-30T08:00:00Z"

    second_payload = create_food_log_payload(food["id"])
    second_payload["quantity_g"] = 200
    second_payload["consumed_at"] = "2026-11-30T14:00:00Z"

    third_payload = create_food_log_payload(food["id"])
    third_payload["quantity_g"] = 150
    third_payload["consumed_at"] = "2026-11-29T12:00:00Z"

    client.post("/api/v1/food-logs", json=first_payload)
    client.post("/api/v1/food-logs", json=second_payload)
    client.post("/api/v1/food-logs", json=third_payload)

    response = client.get(
        "/api/v1/food-logs",
        params={"target_date": "2026-11-30"},
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2
    assert data[0]["quantity_g"] == 200
    assert data[1]["quantity_g"] == 100


def test_get_food_logs_by_date_without_logs(client):
    response = client.get(
        "/api/v1/food-logs",
        params={"target_date": "2026-11-30"},
    )

    assert response.status_code == 200
    assert response.json() == []


def test_get_food_logs_by_date_with_invalid_date(client):
    response = client.get(
        "/api/v1/food-logs",
        params={"target_date": "invalid-date"},
    )

    assert response.status_code == 422


def test_get_all_food_logs_without_date_filter(client):
    food = create_food(client)

    for consumed_at in (
        "2026-11-29T12:00:00Z",
        "2026-11-30T12:00:00Z",
    ):
        payload = create_food_log_payload(food["id"])
        payload["consumed_at"] = consumed_at

        client.post(
            "/api/v1/food-logs",
            json=payload,
        )

    response = client.get("/api/v1/food-logs")

    assert response.status_code == 200
    assert len(response.json()) == 2

def test_get_food_logs_by_meal_type(client):
    food = create_food(client)

    meals = ["breakfast", "lunch", "dinner", "lunch"]

    for index, meal_type in enumerate(meals):
        payload = create_food_log_payload(food["id"])
        payload["meal_type"] = meal_type
        payload["consumed_at"] = (
            f"2026-11-30T{8 + index:02d}:00:00Z"
        )

        client.post(
            "/api/v1/food-logs",
            json=payload,
        )

    response = client.get(
        "/api/v1/food-logs",
        params={"meal_type": "lunch"},
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2
    assert all(log["meal_type"] == "lunch" for log in data)


def test_get_food_logs_by_date_and_meal_type(client):
    food = create_food(client)

    logs = [
        ("2026-11-30T08:00:00Z", "breakfast"),
        ("2026-11-30T12:00:00Z", "lunch"),
        ("2026-11-29T12:00:00Z", "lunch"),
        ("2026-11-30T19:00:00Z", "dinner"),
    ]

    for consumed_at, meal_type in logs:
        payload = create_food_log_payload(food["id"])
        payload["consumed_at"] = consumed_at
        payload["meal_type"] = meal_type

        client.post(
            "/api/v1/food-logs",
            json=payload,
        )

    response = client.get(
        "/api/v1/food-logs",
        params={
            "target_date": "2026-11-30",
            "meal_type": "lunch",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 1
    assert data[0]["meal_type"] == "lunch"
    assert data[0]["consumed_at"].startswith("2026-11-30")


def test_get_food_logs_by_meal_type_without_results(client):
    response = client.get(
        "/api/v1/food-logs",
        params={"meal_type": "dinner"},
    )

    assert response.status_code == 200
    assert response.json() == []


def test_get_food_logs_with_invalid_meal_type(client):
    response = client.get(
        "/api/v1/food-logs",
        params={"meal_type": "midnight_meal"},
    )

    assert response.status_code == 422


def test_get_food_logs_pagination(client):
    food = create_food(client)

    for hour in range(8, 13):
        payload = create_food_log_payload(food["id"])
        payload["consumed_at"] = (
            f"2026-11-30T{hour:02d}:00:00Z"
        )

        response = client.post(
            "/api/v1/food-logs",
            json=payload,
        )

        assert response.status_code == 201

    first_page = client.get(
        "/api/v1/food-logs",
        params={"skip": 0, "limit": 2},
    )

    second_page = client.get(
        "/api/v1/food-logs",
        params={"skip": 2, "limit": 2},
    )

    assert first_page.status_code == 200
    assert second_page.status_code == 200

    first_data = first_page.json()
    second_data = second_page.json()

    assert len(first_data) == 2
    assert len(second_data) == 2

    assert first_data[0]["consumed_at"].startswith(
        "2026-11-30T12:00:00"
    )

    assert second_data[0]["consumed_at"].startswith(
        "2026-11-30T10:00:00"
    )

    first_ids = {log["id"] for log in first_data}
    second_ids = {log["id"] for log in second_data}

    assert first_ids.isdisjoint(second_ids)


def test_get_food_logs_pagination_default_limit(client):
    food = create_food(client)

    for hour in range(8, 33):
        payload = create_food_log_payload(food["id"])
        payload["consumed_at"] = (
            f"2026-11-30T{hour % 24:02d}:00:00Z"
        )

        client.post(
            "/api/v1/food-logs",
            json=payload,
        )

    response = client.get("/api/v1/food-logs")

    assert response.status_code == 200
    assert len(response.json()) == 20


def test_get_food_logs_pagination_with_filters(client):
    food = create_food(client)

    logs = [
        ("2026-11-30T08:00:00Z", "breakfast"),
        ("2026-11-30T12:00:00Z", "lunch"),
        ("2026-11-30T13:00:00Z", "lunch"),
        ("2026-11-30T19:00:00Z", "dinner"),
        ("2026-11-29T12:00:00Z", "lunch"),
    ]

    for consumed_at, meal_type in logs:
        payload = create_food_log_payload(food["id"])
        payload["consumed_at"] = consumed_at
        payload["meal_type"] = meal_type

        client.post(
            "/api/v1/food-logs",
            json=payload,
        )

    response = client.get(
        "/api/v1/food-logs",
        params={
            "target_date": "2026-11-30",
            "meal_type": "lunch",
            "skip": 1,
            "limit": 1,
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 1
    assert data[0]["meal_type"] == "lunch"
    assert data[0]["consumed_at"].startswith(
        "2026-11-30T12:00:00"
    )


def test_get_food_logs_with_negative_skip(client):
    response = client.get(
        "/api/v1/food-logs",
        params={"skip": -1},
    )

    assert response.status_code == 422


def test_get_food_logs_with_invalid_limit(client):
    response = client.get(
        "/api/v1/food-logs",
        params={"limit": 101},
    )

    assert response.status_code == 422


def test_get_food_logs_pagination_beyond_results(client):
    food = create_food(client)

    payload = create_food_log_payload(food["id"])

    client.post(
        "/api/v1/food-logs",
        json=payload,
    )

    response = client.get(
        "/api/v1/food-logs",
        params={
            "skip": 10,
            "limit": 5,
        },
    )

    assert response.status_code == 200
    assert response.json() == []


def test_create_food_log_with_naive_consumed_at(client):
    food = create_food(client)

    payload = create_food_log_payload(food["id"])
    payload["consumed_at"] = "2026-12-01T10:00:00"

    response = client.post(
        "/api/v1/food-logs",
        json=payload,
    )

    assert response.status_code == 422


def test_create_food_log_with_future_consumed_at(client):
    food = create_food(client)

    future_time = datetime.now(timezone.utc) + timedelta(days=1)

    payload = create_food_log_payload(food["id"])
    payload["consumed_at"] = future_time.isoformat()

    response = client.post(
        "/api/v1/food-logs",
        json=payload,
    )

    assert response.status_code == 422
