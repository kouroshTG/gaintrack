
def create_chicken_payload():
    return {
        "name": "Chicken Breast",
        "calories_kcal": 165,
        "protein_g": 31,
        "carbs_g": 0,
        "fat_g": 3.6,
    }


def test_create_food(client):
    response = client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    assert response.status_code == 201

    data = response.json()

    assert data["id"] == 1
    assert data["name"] == "Chicken Breast"
    assert data["calories_kcal"] == 165
    assert data["protein_g"] == 31


def test_get_all_foods(client):
    client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    response = client.get("/api/v1/foods")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Chicken Breast"


def test_get_food_by_id(client):
    create_response = client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    food_id = create_response.json()["id"]

    response = client.get(f"/api/v1/foods/{food_id}")

    assert response.status_code == 200
    assert response.json()["id"] == food_id
    assert response.json()["name"] == "Chicken Breast"


def test_get_nonexistent_food(client):
    response = client.get("/api/v1/foods/1900")

    assert response.status_code == 404
    assert response.json()["detail"] == "Food not found"


def test_delete_food(client):
    create_response = client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    food_id = create_response.json()["id"]

    delete_response = client.delete(
        f"/api/v1/foods/{food_id}"
    )

    assert delete_response.status_code == 204

    get_response = client.get(
        f"/api/v1/foods/{food_id}"
    )

    assert get_response.status_code == 404


def test_create_food_with_short_name(client):
    payload = create_chicken_payload()
    payload["name"] = "A"

    response = client.post(
        "/api/v1/foods",
        json=payload,
    )

    assert response.status_code == 422


def test_create_food_with_negative_calories(client):
    payload = create_chicken_payload()
    payload["calories_kcal"] = -100

    response = client.post(
        "/api/v1/foods",
        json=payload,
    )

    assert response.status_code == 422


def test_create_food_with_negative_protein(client):
    payload = create_chicken_payload()
    payload["protein_g"] = -10

    response = client.post(
        "/api/v1/foods",
        json=payload,
    )

    assert response.status_code == 422



def test_search_food_by_name(client):
    client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    response = client.get(
        "/api/v1/foods/search",
        params={"search": "chicken"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Chicken Breast"


def test_search_food_case_insensitive(client):
    client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    response = client.get(
        "/api/v1/foods/search",
        params={"search": "CHICKEN"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_search_food_with_limit(client):
    client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    second_food = create_chicken_payload()
    second_food["name"] = "Chicken Soup"

    client.post(
        "/api/v1/foods",
        json=second_food,
    )

    response = client.get(
        "/api/v1/foods/search",
        params={
            "search": "chicken",
            "limit": 1,
        },
    )

    assert response.status_code == 200
    assert len(response.json()) == 1

def test_search_food_with_skip(client):
    first_food = create_chicken_payload()
    first_food["name"] = "Chicken Breast"

    second_food = create_chicken_payload()
    second_food["name"] = "Chicken Soup"

    client.post("/api/v1/foods", json=first_food)
    client.post("/api/v1/foods", json=second_food)

    response = client.get(
        "/api/v1/foods/search",
        params={
            "search": "chicken",
            "skip": 1,
            "limit": 1,
        },
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Chicken Soup"


def test_search_food_with_default_pagination(client):
    client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    response = client.get(
        "/api/v1/foods/search",
        params={"search": "chicken"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_search_food_with_negative_skip(client):
    response = client.get(
        "/api/v1/foods/search",
        params={
            "search": "chicken",
            "skip": -1,
        },
    )

    assert response.status_code == 422


def test_search_food_with_excessive_limit(client):
    response = client.get(
        "/api/v1/foods/search",
        params={
            "search": "chicken",
            "limit": 101,
        },
    )

    assert response.status_code == 422


def test_search_food_with_skip_beyond_results(client):
    client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    response = client.get(
        "/api/v1/foods/search",
        params={
            "search": "chicken",
            "skip": 10,
            "limit": 10,
        },
    )

    assert response.status_code == 200
    assert response.json() == []

def test_calculate_catalog_food_nutrition(client):
    food_payload = create_chicken_payload()

    create_response = client.post(
        "/api/v1/foods",
        json=food_payload,
    )

    food_id = create_response.json()["id"]

    response = client.get(
        f"/api/v1/foods/{food_id}/nutrition",
        params={"quantity_g": 150},
    )

    assert response.status_code == 200

    data = response.json()

    assert data["food_name"] == "Chicken Breast"
    assert data["quantity_g"] == 150
    assert data["calories_kcal"] == 247.5
    assert data["protein_g"] == 46.5
    assert data["carbs_g"] == 0
    assert data["fat_g"] == 5.4


def test_calculate_catalog_food_nutrition_with_50g(client):
    create_response = client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    food_id = create_response.json()["id"]

    response = client.get(
        f"/api/v1/foods/{food_id}/nutrition",
        params={"quantity_g": 50},
    )

    assert response.status_code == 200
    assert response.json()["calories_kcal"] == 82.5
    assert response.json()["protein_g"] == 15.5


def test_calculate_catalog_food_nutrition_not_found(client):
    response = client.get(
        "/api/v1/foods/9999/nutrition",
        params={"quantity_g": 100},
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Food not found"


def test_calculate_catalog_food_nutrition_with_invalid_quantity(client):
    create_response = client.post(
        "/api/v1/foods",
        json=create_chicken_payload(),
    )

    food_id = create_response.json()["id"]

    response = client.get(
        f"/api/v1/foods/{food_id}/nutrition",
        params={"quantity_g": 0},
    )

    assert response.status_code == 422


def test_calculate_food_nutrition(client):
    response = client.post(
        "/api/v1/foods/calculate",
        params={"quantity_g": 150},
        json=create_chicken_payload(),
    )

    assert response.status_code == 200

    data = response.json()

    assert data["food_name"] == "Chicken Breast"
    assert data["quantity_g"] == 150
    assert data["calories_kcal"] == 247.5
    assert data["protein_g"] == 46.5
    assert data["carbs_g"] == 0
    assert data["fat_g"] == 5.4


def test_delete_nonexistent_food(client):
    response = client.delete("/api/v1/foods/9999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Food not found"
