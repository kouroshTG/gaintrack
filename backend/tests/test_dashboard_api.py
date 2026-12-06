from datetime import datetime, timezone

import pytest


def profile_payload(**overrides):
    data = {
        "age": 21,
        "gender": "male",
        "height_cm": 192,
        "current_weight_kg": 60,
        "target_weight_kg": 75,
        "activity_level": "moderate",
        "goal": "weight_gain",
    }

    data.update(overrides)
    return data


def test_dashboard_returns_404_without_profile(client):
    response = client.get("/api/v1/dashboard")

    assert response.status_code == 404
    assert response.json()["detail"] == "User profile not found"


def test_dashboard_uses_profile_weight_when_no_weight_logs(client):
    profile_response = client.post(
        "/api/v1/users/profile",
        json=profile_payload(),
    )
    assert profile_response.status_code == 200

    response = client.get("/api/v1/dashboard")

    assert response.status_code == 200

    data = response.json()

    assert data["weight"]["latest_weight"] is None
    assert data["weight"]["progress"] is None
    assert data["weight"]["nutrition_weight_kg"] == 60
    assert data["weight"]["nutrition_weight_source"] == "profile"


def test_dashboard_uses_latest_weight_and_food_summary(client):
    # Create user profile
    profile_response = client.post(
        "/api/v1/users/profile",
        json=profile_payload(),
    )
    assert profile_response.status_code == 200

    # Create a food item
    food_response = client.post(
        "/api/v1/foods",
        json={
            "name": "Test Chicken",
            "calories_kcal": 200,
            "protein_g": 10,
            "carbs_g": 20,
            "fat_g": 5,
        },
    )
    assert food_response.status_code == 201

    food_id = food_response.json()["id"]

    # Log 150 grams of food consumed today
    food_log_response = client.post(
        "/api/v1/food-logs",
        json={
            "food_id": food_id,
            "quantity_g": 150,
            "meal_type": "lunch",
            "consumed_at": datetime.now(timezone.utc).isoformat(),
        },
    )
    assert food_log_response.status_code == 201

    # Create two weight records
    first_weight_response = client.post(
        "/api/v1/weight-logs",
        json={
            "weight_kg": 61,
            "recorded_at": "2026-11-29T10:00:00Z",
        },
    )
    assert first_weight_response.status_code == 201

    latest_weight_response = client.post(
        "/api/v1/weight-logs",
        json={
            "weight_kg": 62,
            "recorded_at": "2026-11-30T10:00:00Z",
        },
    )
    assert latest_weight_response.status_code == 201

    # Request dashboard
    response = client.get("/api/v1/dashboard")

    assert response.status_code == 200

    data = response.json()

    # Weight information
    assert data["weight"]["latest_weight"]["weight_kg"] == 62
    assert data["weight"]["nutrition_weight_kg"] == 62
    assert data["weight"]["nutrition_weight_source"] == "weight_log"

    assert data["weight"]["progress"]["total_records"] == 2
    assert data["weight"]["progress"]["first_weight_kg"] == 61
    assert data["weight"]["progress"]["latest_weight_kg"] == 62
    assert data["weight"]["progress"]["weight_change_kg"] == 1

    # Food summary
    assert data["food_summary"]["total_logs"] == 1

    # Consumed nutrition
    assert data["nutrition"]["calories_consumed_kcal"] == pytest.approx(300)
    assert data["nutrition"]["protein"]["consumed_g"] == pytest.approx(15)
    assert data["nutrition"]["carbs"]["consumed_g"] == pytest.approx(30)
    assert data["nutrition"]["fat"]["consumed_g"] == pytest.approx(7.5)

    # Remaining nutrition
    assert data["nutrition"]["calories_remaining_kcal"] == pytest.approx(
        data["nutrition"]["calorie_target_kcal"] - 300
    )

    assert data["nutrition"]["protein"]["remaining_g"] == pytest.approx(
        data["nutrition"]["protein"]["target_g"] - 15
    )

    # The saved profile must remain unchanged
    saved_profile_response = client.get("/api/v1/users/profile")

    assert saved_profile_response.status_code == 200
    assert saved_profile_response.json()["current_weight_kg"] == 60
