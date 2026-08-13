"""
Threat Hunting Search Endpoint.
Provides a REST interface to search Elasticsearch for indexed events.
"""
from fastapi import APIRouter, HTTPException, status
from app.schemas.search import SearchRequest, SearchResponse
from app.services.search_service import execute_search
from app.services import reports_service

router = APIRouter()


@router.post(
    "/search",
    response_model=SearchResponse,
    status_code=status.HTTP_200_OK,
    summary="Search for threat events",
    description="Queries Elasticsearch for indexed events matching the provided filters."
)
async def search_events(request: SearchRequest):
    """
    Execute a structured search against Elasticsearch.
    All fields in SearchRequest are optional.
    """
    try:
        response = execute_search(request)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

    # Auto-save a report if results were returned
    if response.events:
        # Build a readable description from the active filters
        active_filters = {
            k: v for k, v in request.model_dump().items()
            if v is not None and k != "time_range"
        }
        filter_str = ", ".join(
            f"{k}={v}" for k, v in active_filters.items()
        ) if active_filters else "all events"

        reports_service.save_report(
            title=f"Threat Hunt — {filter_str}",
            description=(
                f"Structured search results for filter: {filter_str}. "
                f"Returned {response.total_results} event(s)."
            ),
            report_type="Threat Hunt",
            events=[e.model_dump() for e in response.events],
            query_description=filter_str,
        )

    return response
