
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.api.routes.auth import router as auth_router
from backend.api.routes.bearing import router as bearing_router
from backend.api.routes.compressor import router as compressor_router


# Project paths
PROJECT_ROOT = Path(__file__).resolve().parents[2]

BEARING_MODEL_PATH = (
    PROJECT_ROOT / "backend" / "models" / "cwru"
    / "bearing_fault_rf_final.joblib"
)

METROPT3_RESULTS_PATH = (
    PROJECT_ROOT / "backend" / "models" / "metropt3"
    / "rule_detector"
)

COMPRESSOR_PREDICTIONS_PATH = (
    METROPT3_RESULTS_PATH / "minute_predictions.csv"
)

COMPRESSOR_EPISODES_PATH = (
    METROPT3_RESULTS_PATH / "detected_episodes.csv"
)


# FastAPI application
app = FastAPI(
    title="FactoryOS API",
    description="Industrial IoT and Predictive Maintenance Platform",
    version="1.0.0",
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(auth_router)
app.include_router(bearing_router)
app.include_router(compressor_router)


# Root endpoint
@app.get("/")
def root():
    return {
        "application": "FactoryOS",
        "message": "FactoryOS API is running",
        "version": "1.0.0",
    }


# Health check
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "FactoryOS",
        "api": "operational",
    }


# Model availability
@app.get("/api/models")
def model_status():

    bearing_available = BEARING_MODEL_PATH.is_file()

    compressor_available = (
        COMPRESSOR_PREDICTIONS_PATH.is_file()
        and COMPRESSOR_EPISODES_PATH.is_file()
    )

    return {
        "bearing_model": {
            "available": bearing_available,
            "status": (
                "available" if bearing_available else "not_available"
            ),
            "validation": (
                "Experimental CWRU laboratory dataset model. "
                "Not independently validated for industrial deployment."
            ),
        },
        "compressor_analysis": {
            "available": compressor_available,
            "status": (
                "available" if compressor_available else "not_available"
            ),
            "data_type": "Historical MetroPT-3 dataset",
            "validation": (
                "Experimental historical anomaly analysis. "
                "Not validated for production deployment."
            ),
        },
    }


# API information
@app.get("/api")
def api_information():
    return {
        "application": "FactoryOS",
        "documentation": "/docs",
        "health": "/api/health",
        "models": "/api/models",
        "authentication": {
            "login": "/api/auth/login",
            "profile": "/api/auth/me",
            "user_management": "/api/auth/users",
        },
    }
