
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.modules.users.router import router as users_router
from app.modules.nutrition.router import router as nutrition_router
from app.modules.foods.router import router as foods_router
from app.modules.food_logs.router import router as food_logs_router
from app.modules.weight_tracking.router import router as weight_tracking_router
from app.modules.dashboard.router import router as dashboard_router


app = FastAPI(
    title="GainTrack API",
    description="Personal Nutrition and Weight Gain Tracker",
    version="0.1.0",
)


cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:8081").split(",")
    if origin.strip()
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(users_router, prefix="/api/v1")
app.include_router(nutrition_router, prefix="/api/v1")
app.include_router(foods_router, prefix="/api/v1")
app.include_router(food_logs_router, prefix="/api/v1")
app.include_router(weight_tracking_router, prefix="/api/v1")
app.include_router(dashboard_router, prefix="/api/v1")


@app.get("/")
def root():
    return {
        "message": "Welcome to GainTrack API",
        "status": "running",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "gaintrack-backend",
    }
