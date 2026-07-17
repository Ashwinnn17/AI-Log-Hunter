"""
Threat Hunting Search Endpoint.
Provides a REST interface to search Elasticsearch for indexed events.
"""
from fastapi import APIRouter, HTTPException, status
from app.schemas.search import SearchRequest, SearchResponse
from app.services.search_service import execute_search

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
        return response
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
