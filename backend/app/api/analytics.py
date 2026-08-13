"""
Analytics API Endpoint.
GET /analytics — Returns aggregated telemetry data from Elasticsearch.
"""
import logging

from fastapi import APIRouter, HTTPException, status

from app.schemas.analytics import AnalyticsResponse
from app.services.analytics_service import get_analytics

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get(
    "/analytics",
    response_model=AnalyticsResponse,
    status_code=status.HTTP_200_OK,
    summary="Analytics Dashboard Data",
    description=(
        "Returns aggregated telemetry data from Elasticsearch: "
        "event ID distribution, top processes, top users, events over time, "
        "severity distribution, and MITRE ATT&CK technique counts."
    ),
    tags=["Analytics"],
)
def get_analytics_data():
    """
    GET /analytics.
    Flow: Elasticsearch aggregations → AnalyticsResponse
    """
    logger.info("[Analytics API] Analytics data requested.")
    try:
        result: AnalyticsResponse = get_analytics()
    except ValueError as e:
        logger.error(f"[Analytics API] Error: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e),
        )
    except Exception as e:
        logger.error(f"[Analytics API] Unexpected error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred while fetching analytics.",
        )
    logger.info(f"[Analytics API] Returning analytics — {result.total_events} total events.")
    return result
