import os

from dotenv import load_dotenv
from sqlalchemy import URL
from sqlalchemy.engine import make_url


load_dotenv()


def _database_url_from_env() -> URL:
    """Build the database URL from a single DATABASE_URL value.

    Hosted platforms usually expose one connection string, often with the
    ``postgresql://`` prefix. SQLAlchemy needs the psycopg driver to be
    explicit, so the driver name is normalized here.
    """

    url = make_url(os.environ["DATABASE_URL"])

    if url.drivername in {"postgresql", "postgres"}:
        url = url.set(drivername="postgresql+psycopg")

    return url


def _database_url_from_parts() -> URL:
    db_host = os.getenv("DB_HOST")
    db_port = os.getenv("DB_PORT")
    db_name = os.getenv("DB_NAME")
    db_user = os.getenv("DB_USER")
    db_password = os.getenv("DB_PASSWORD")

    required_settings = {
        "DB_HOST": db_host,
        "DB_PORT": db_port,
        "DB_NAME": db_name,
        "DB_USER": db_user,
        "DB_PASSWORD": db_password,
    }

    missing_settings = [
        key
        for key, value in required_settings.items()
        if not value
    ]

    if missing_settings:
        raise RuntimeError(
            "Missing database settings: "
            f"{', '.join(missing_settings)} "
            "(set DATABASE_URL or all DB_* variables)"
        )

    return URL.create(
        drivername="postgresql+psycopg",
        username=db_user,
        password=db_password,
        host=db_host,
        port=int(db_port),
        database=db_name,
    )


if os.getenv("DATABASE_URL"):
    DATABASE_URL = _database_url_from_env()
else:
    DATABASE_URL = _database_url_from_parts()
