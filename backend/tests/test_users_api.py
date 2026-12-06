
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


def test_get_profile_not_found(client):
    response = client.get("/api/v1/users/profile")

    assert response.status_code == 404
    assert response.json()["detail"] == "User profile not found"


def test_create_user_profile(client):
    response = client.post(
        "/api/v1/users/profile",
        json=profile_payload(),
    )

    assert response.status_code == 200

    data = response.json()

    assert data["message"] == "Profile saved successfully"
    assert data["profile"]["id"] == 1
    assert data["profile"]["age"] == 21
    assert data["profile"]["current_weight_kg"] == 60
    assert data["profile"]["target_weight_kg"] == 75
    assert "created_at" in data["profile"]
    assert "updated_at" in data["profile"]


def test_get_saved_user_profile(client):
    client.post(
        "/api/v1/users/profile",
        json=profile_payload(),
    )

    response = client.get("/api/v1/users/profile")

    assert response.status_code == 200

    data = response.json()

    assert data["id"] == 1
    assert data["age"] == 21
    assert data["gender"] == "male"
    assert data["current_weight_kg"] == 60


def test_update_existing_user_profile(client):
    first_response = client.post(
        "/api/v1/users/profile",
        json=profile_payload(),
    )

    first_profile = first_response.json()["profile"]

    updated_response = client.post(
        "/api/v1/users/profile",
        json=profile_payload(
            age=22,
            current_weight_kg=62,
        ),
    )

    assert updated_response.status_code == 200

    updated_profile = updated_response.json()["profile"]

    assert updated_profile["id"] == first_profile["id"]
    assert updated_profile["age"] == 22
    assert updated_profile["current_weight_kg"] == 62

    get_response = client.get("/api/v1/users/profile")

    assert get_response.status_code == 200
    assert get_response.json()["age"] == 22
    assert get_response.json()["current_weight_kg"] == 62

def test_create_profile_with_invalid_age(client):
    for age in (0, -1, 121):
        response = client.post(
            "/api/v1/users/profile",
            json=profile_payload(age=age),
        )

        assert response.status_code == 422

def test_create_profile_with_invalid_height(client):
    for height in (0, -1, 251):
        response = client.post(
            "/api/v1/users/profile",
            json=profile_payload(height_cm=height),
        )

        assert response.status_code == 422


def test_create_profile_with_invalid_weights(client):
    invalid_weights = (0, -1, 501)

    for weight in invalid_weights:
        for field in (
            "current_weight_kg",
            "target_weight_kg",
        ):
            response = client.post(
                "/api/v1/users/profile",
                json=profile_payload(**{field: weight}),
            )

            assert response.status_code == 422

def test_create_profile_with_invalid_enums(client):
    invalid_values = {
        "gender": "unknown",
        "activity_level": "extreme",
        "goal": "lose_weight",
    }

    for field, value in invalid_values.items():
        response = client.post(
            "/api/v1/users/profile",
            json=profile_payload(**{field: value}),
        )

        assert response.status_code == 422

def test_create_profile_with_missing_required_fields(client):
    required_fields = (
        "age",
        "gender",
        "height_cm",
        "current_weight_kg",
        "target_weight_kg",
        "activity_level",
        "goal",
    )

    for field in required_fields:
        payload = profile_payload()
        payload.pop(field)

        response = client.post(
            "/api/v1/users/profile",
            json=payload,
        )

        assert response.status_code == 422


def test_profile_updated_at_changes_on_update(client):
    first_response = client.post(
        "/api/v1/users/profile",
        json=profile_payload(),
    )

    assert first_response.status_code == 200

    first_profile = first_response.json()["profile"]

    updated_response = client.post(
        "/api/v1/users/profile",
        json=profile_payload(
            age=22,
            current_weight_kg=62,
        ),
    )

    assert updated_response.status_code == 200

    updated_profile = updated_response.json()["profile"]

    assert updated_profile["id"] == first_profile["id"]
    assert updated_profile["created_at"] == first_profile["created_at"]
    assert updated_profile["updated_at"] != first_profile["updated_at"]
