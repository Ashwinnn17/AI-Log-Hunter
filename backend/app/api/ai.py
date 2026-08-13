"""
AI API Endpoints.
POST /ai/search — Full pipeline:
    Natural Language → Ollama → Validated JSON → QueryNormalizer → SearchService → Elasticsearch → Results
"""
import logging
import time
import json

from fastapi import APIRouter, HTTPException, status
from app.schemas.ai import AISearchRequest
from app.schemas.search import SearchRequest, SearchResponse
from app.services.ai.ollama_service import query_ollama
from app.services.ai.query_normalizer import query_normalizer
from app.services.search_service import execute_search
from app.services import reports_service

logger = logging.getLogger(__name__)
router = APIRouter()


def _log_ai_search(original_query: str, ai_response: dict, normalized_query: dict, execution_time_ms: int, returned_events: int) -> None:
    """Helper to log the AI search in a structured format."""
    # Filter out None values for cleaner logs similar to example
    clean_ai = {k: v for k, v in ai_response.items() if v is not None}
    clean_norm = {k: v for k, v in normalized_query.items() if v is not None}

    log_msg = (
        "\n==================================================\n"
        "Original Query\n"
        f"{original_query}\n"
        "--------------------------------------------------\n"
        "AI Response\n"
        f"{json.dumps(clean_ai, indent=4)}\n"
        "--------------------------------------------------\n"
        "Normalized Query\n"
        f"{json.dumps(clean_norm, indent=4)}\n"
        "--------------------------------------------------\n"
        "Execution Time\n"
        f"{execution_time_ms} ms\n"
        "--------------------------------------------------\n"
        "Returned Events\n"
        f"{returned_events}\n"
        "=================================================="
    )
    logger.info(log_msg)


@router.post(
    "/ai/search",
    response_model=SearchResponse,
    status_code=status.HTTP_200_OK,
    summary="AI Natural Language Search",
    description=(
        "Translates a natural language query into normalized Elasticsearch filters "
        "via Ollama and returns matching events."
    )
)
async def ai_search(request: AISearchRequest):
    """
    POST /ai/search full pipeline:
      1. Validate input
      2. Ollama → structured JSON
      3. QueryNormalizer → Elasticsearch-ready values
      4. SearchService → Elasticsearch query
      5. Return SearchResponse (total_results, query_time_ms, events)
    """
    if not request.query or not request.query.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Query cannot be empty."
        )

    # ── Step 1: Ollama ───────────────────────────────────────────────────────
    try:
        raw_filters = await query_ollama(request.query)
    except ValueError as e:
        logger.error(f"AI Service Error: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"AI Service error: {e}"
        ) from None
    except Exception as e:
        logger.error(f"Unexpected AI Error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred communicating with the AI service."
        ) from None

    # ── Step 2: QueryNormalizer ──────────────────────────────────────────────
    normalized = query_normalizer.normalize(raw_filters)

    # ── Step 3: Check for Empty Query ────────────────────────────────────────
    # If the AI couldn't extract any valid filter, do not execute a match_all search
    if not any([
        normalized.process_name,
        normalized.event_id,
        normalized.username,
        normalized.computer,
        normalized.provider,
        normalized.time_range
    ]):
        _log_ai_search(
            original_query=request.query,
            ai_response=raw_filters.model_dump(),
            normalized_query=normalized.model_dump(),
            execution_time_ms=0,
            returned_events=0
        )
        return SearchResponse(
            total_results=0,
            query_time_ms=0,
            events=[],
            message="Unable to interpret the query. Please try a more specific search."
        )

    # ── Step 4: Build SearchRequest ──────────────────────────────────────────
    search_request = SearchRequest(
        process_name=normalized.process_name,
        event_id=normalized.event_id,
        username=normalized.username,
        computer=normalized.computer,
        provider=normalized.provider,
        time_range=None,
    )

    # ── Step 5: Execute search via existing SearchService ───────────────────
    try:
        result: SearchResponse = execute_search(search_request)
    except ValueError as e:
        logger.error(f"Elasticsearch Error: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Elasticsearch is unavailable."
        ) from None
    except Exception as e:
        logger.error(f"Unexpected Search Error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during search."
        ) from None

    # ── Step 6: Auto-save Report ─────────────────────────────────────────────
    if result.events:
        reports_service.save_report(
            title=f"AI Hunt — {request.query[:60]}",
            description=(
                f"AI-powered search for: \"{request.query}\". "
                f"Returned {result.total_results} event(s)."
            ),
            report_type="AI Hunt",
            events=[e.model_dump() for e in result.events],
            query_description=request.query,
        )

    # ── Step 7: Log and Return ────────────────────────────────────────────────
    _log_ai_search(
        original_query=request.query,
        ai_response=raw_filters.model_dump(),
        normalized_query=normalized.model_dump(),
        execution_time_ms=result.query_time_ms,
        returned_events=result.total_results
    )

    return result
