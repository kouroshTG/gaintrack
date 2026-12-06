from datetime import datetime, timedelta, timezone

def create_weight_log(
    client,
    weight_kg=60,
    recorded_at=None,
):
    payload = {
        "weight_kg": weight_kg,
    }

    if recorded_at is not None:
        payload["recorded_at"] = recorded_at

    return client.post(
        "/api/v1/weight-logs",
        json=payload,
    )


def test_create_weight_log(client):
    response = create_weight_log(
        client,
        weight_kg=60.5,
    )

    assert response.status_code == 201

    data = response.json()

    assert data["weight_kg"] == 60.5
    assert data["recorded_at"] is not None
    assert data["created_at"] is not None
    assert data["id"] is not None


def test_create_weight_log_with_custom_recorded_at(client):
    response = create_weight_log(
        client,
        weight_kg=61.5,
        recorded_at="2026-11-30T10:00:00+00:00",
    )

    assert response.status_code == 201

    data = response.json()

    assert data["weight_kg"] == 61.5
    assert data["recorded_at"].startswith(
        "2026-11-30T10:00:00"
    )


def test_create_weight_log_with_timezone_offset(client):
    response = create_weight_log(
        client,
        weight_kg=62,
        recorded_at="2026-11-30T13:30:00+03:30",
    )

    assert response.status_code == 201

    data = response.json()

    assert data["recorded_at"].startswith(
        "2026-11-30T10:00:00"
    )


def test_create_weight_log_with_naive_datetime(client):
    response = create_weight_log(
        client,
        weight_kg=60,
        recorded_at="2026-11-30T10:00:00",
    )

    assert response.status_code == 422

def test_create_weight_log_with_future_recorded_at(client):
    future_date = (
        datetime.now(timezone.utc) + timedelta(days=1)
    ).isoformat()

    response = create_weight_log(
        client,
        weight_kg=60,
        recorded_at=future_date,
    )

    assert response.status_code == 422

def test_create_weight_log_with_invalid_weight(client):
    for weight in (0, -10, 501):
        response = create_weight_log(
            client,
            weight_kg=weight,
        )

        assert response.status_code == 422


def test_get_weight_logs(client):
    create_weight_log(
        client,
        60,
        "2026-11-29T10:00:00Z",
    )

    create_weight_log(
        client,
        61,
        "2026-11-30T10:00:00Z",
    )

    response = client.get(
        "/api/v1/weight-logs"
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2
    assert data[0]["weight_kg"] == 61
    assert data[1]["weight_kg"] == 60


def test_get_weight_logs_by_date_range(client):
    dates = [
        ("2026-11-28T10:00:00Z", 59),
        ("2026-11-29T10:00:00Z", 60),
        ("2026-11-30T10:00:00Z", 61),
        ("2026-12-01T10:00:00Z", 62),
    ]

    for recorded_at, weight in dates:
        create_weight_log(
            client,
            weight,
            recorded_at,
        )

    response = client.get(
        "/api/v1/weight-logs",
        params={
            "start_date": "2026-11-29",
            "end_date": "2026-11-30",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2
    assert data[0]["weight_kg"] == 61
    assert data[1]["weight_kg"] == 60


def test_get_weight_logs_with_pagination(client):
    for hour in range(8, 13):
        create_weight_log(
            client,
            weight_kg=60 + hour,
            recorded_at=f"2026-11-30T{hour:02d}:00:00Z",
        )

    response = client.get(
        "/api/v1/weight-logs",
        params={
            "skip": 1,
            "limit": 2,
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2
    assert data[0]["weight_kg"] == 71
    assert data[1]["weight_kg"] == 70


def test_get_latest_weight_log(client):
    create_weight_log(
        client,
        60,
        "2026-11-29T10:00:00Z",
    )

    create_weight_log(
        client,
        65,
        "2026-11-30T10:00:00Z",
    )

    response = client.get(
        "/api/v1/weight-logs/latest"
    )

    assert response.status_code == 200
    assert response.json()["weight_kg"] == 65


def test_get_latest_weight_log_without_records(client):
    response = client.get(
        "/api/v1/weight-logs/latest"
    )

    assert response.status_code == 404


def test_get_weight_progress(client):
    create_weight_log(
        client,
        60,
        "2026-11-28T10:00:00Z",
    )

    create_weight_log(
        client,
        62,
        "2026-11-29T10:00:00Z",
    )

    create_weight_log(
        client,
        65,
        "2026-11-30T10:00:00Z",
    )

    response = client.get(
        "/api/v1/weight-logs/progress"
    )

    assert response.status_code == 200

    data = response.json()

    assert data["first_weight_kg"] == 60
    assert data["latest_weight_kg"] == 65
    assert data["weight_change_kg"] == 5
    assert data["total_records"] == 3
    assert data["period_start"].startswith(
        "2026-11-28T10:00:00"
    )
    assert data["period_end"].startswith(
        "2026-11-30T10:00:00"
    )


def test_get_weight_progress_with_date_range(client):
    create_weight_log(
        client,
        58,
        "2026-11-28T10:00:00Z",
    )

    create_weight_log(
        client,
        60,
        "2026-11-29T10:00:00Z",
    )

    create_weight_log(
        client,
        64,
        "2026-11-30T10:00:00Z",
    )

    response = client.get(
        "/api/v1/weight-logs/progress",
        params={
            "start_date": "2026-11-29",
            "end_date": "2026-11-30",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["first_weight_kg"] == 60
    assert data["latest_weight_kg"] == 64
    assert data["weight_change_kg"] == 4
    assert data["total_records"] == 2

def test_get_weight_progress_with_more_than_100_records(client):
    start_date = datetime(
        2026, 1, 1, 10, 0, tzinfo=timezone.utc
    )

    for day in range(101):
        recorded_at = (
            start_date + timedelta(days=day)
        ).isoformat()

        response = create_weight_log(
            client,
            weight_kg=51 + day,
            recorded_at=recorded_at,
        )

        assert response.status_code == 201

    response = client.get(
        "/api/v1/weight-logs/progress"
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_records"] == 101
    assert data["first_weight_kg"] == 51
    assert data["latest_weight_kg"] == 151
    assert data["weight_change_kg"] == 100

def test_get_weight_progress_without_records(client):
    response = client.get(
        "/api/v1/weight-logs/progress"
    )

    assert response.status_code == 404


def test_get_weight_logs_with_invalid_date_range(client):
    response = client.get(
        "/api/v1/weight-logs",
        params={
            "start_date": "2026-12-01",
            "end_date": "2026-11-01",
        },
    )

    assert response.status_code == 422


def test_get_weight_progress_with_invalid_date_range(client):
    response = client.get(
        "/api/v1/weight-logs/progress",
        params={
            "start_date": "2026-12-01",
            "end_date": "2026-11-01",
        },
    )

    assert response.status_code == 422


def test_get_weight_logs_with_invalid_pagination(client):
    response = client.get(
        "/api/v1/weight-logs",
        params={
            "skip": -1,
        },
    )

    assert response.status_code == 422

    response = client.get(
        "/api/v1/weight-logs",
        params={
            "limit": 101,
        },
    )

    assert response.status_code == 422
