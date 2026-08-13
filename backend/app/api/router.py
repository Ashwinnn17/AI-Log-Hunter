"""
API Router configuration.
Centralizes all API routes into a single APIRouter.
"""
from fastapi import APIRouter
from app.config.settings import settings
from app.api.upload import router as upload_router
from app.api.search import router as search_router
from app.api.ai import router as ai_router
from app.api.investigation import router as investigation_router
from app.api.mitre import router as mitre_router
from app.api.ioc import router as ioc_router
from app.api.analytics import router as analytics_router
from app.api.reports import router as reports_router

# Main API router
api_router = APIRouter()

# Include feature routers
api_router.include_router(upload_router)
api_router.include_router(search_router, tags=["Search"])
api_router.include_router(ai_router, tags=["AI Search"])
api_router.include_router(investigation_router, tags=["AI Investigation"])
api_router.include_router(mitre_router, tags=["MITRE ATT&CK"])
api_router.include_router(ioc_router, tags=["IOC Extraction"])
api_router.include_router(analytics_router, tags=["Analytics"])
api_router.include_router(reports_router, tags=["Reports"])


@api_router.get("/health", tags=["Health"])
async def health_check():
    """
    Health check endpoint to verify the API is running.

    Returns:
        dict: A dictionary containing status, service name, and version.
    """
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION
    }

