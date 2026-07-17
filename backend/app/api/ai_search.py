"""
AI Search Endpoint.
Accepts a natural language query, sends it to Ollama,
and returns the extracted structured filters.
"""
# pyrefly: ignore [missing-import]
from fastapi import APIRouter, HTTPException, status

from app.schemas.ai_search import AISearchRequest, AISearchResponse
from app.services.ollama_service import query_ollama

router = APIRouter()


@router.post(
    "/ai/search",
    response_model=AISearchResponse,
    status_code=status.HTTP_200_OK,
    summary="AI-powered threat hunting search",
    description=(
        "Translates a natural language query into structured Elasticsearch "
        "filters using Ollama."
    )
)
async def ai_search(request: AISearchRequest):
    """
    Receives a natural language query, sends it to Ollama for
    structured filter extraction, and returns the validated result.
    """
    if not request.query or not request.query.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Query cannot be empty."
        )

    try:
        extracted_filters = await query_ollama(request.query)

        return AISearchResponse(
            status="success",
            original_query=request.query,
            extracted_filters=extracted_filters,
        )

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        ) from e
