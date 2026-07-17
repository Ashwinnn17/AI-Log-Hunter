"""
Main entry point for the FastAPI application.
Sets up the FastAPI app, configures CORS, and includes API routers.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config.settings import settings
from app.api.router import api_router

# Initialize the FastAPI application
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Backend API for the AI-Powered Windows Threat Hunting Platform",
)

# Configure Cross-Origin Resource Sharing (CORS)
# This allows the frontend (e.g., Vite on localhost:5173) to communicate with the backend
if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],  # Allows all HTTP methods (GET, POST, etc.)
        allow_headers=["*"],  # Allows all headers
    )

# Include the centralized API router
# All endpoints defined in app.api.router will be registered here
app.include_router(api_router)


if __name__ == "__main__":
    import uvicorn
    # Run the application using Uvicorn if this script is executed directly
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
