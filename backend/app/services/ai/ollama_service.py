"""
Ollama Service.
Handles communication with the local Ollama server to translate
natural language queries into structured JSON.
"""
import json
import logging
import time
import httpx

from app.config.settings import settings
from app.services.ai.prompt_builder import build_ai_search_prompt
from app.schemas.ai import AIExtractedFilters

logger = logging.getLogger(__name__)


async def query_ollama(user_query: str) -> AIExtractedFilters:
    """
    Send a natural language query to Ollama and parse the structured JSON response.
    Logs time taken, model name, and query.
    """
    logger.info(f"Incoming user query: '{user_query}'")
    
    messages = build_ai_search_prompt(user_query)

    payload = {
        "model": settings.MODEL_NAME,
        "messages": messages,
        "stream": False,
        "format": "json",
    }

    ollama_url = f"{settings.OLLAMA_URL}/api/chat"
    start_time = time.perf_counter()

    try:
        async with httpx.AsyncClient(timeout=settings.AI_TIMEOUT) as client:
            response = await client.post(ollama_url, json=payload)
            response.raise_for_status()

    except httpx.ConnectError as e:
        logger.error(f"Connection failure: Could not connect to Ollama at {settings.OLLAMA_URL} - {e}")
        raise ValueError("Ollama is unreachable. Ensure the server is running.") from e
    except httpx.TimeoutException as e:
        logger.error(f"Connection failure: Request timed out after {settings.AI_TIMEOUT}s - {e}")
        raise ValueError("Ollama request timed out.") from e
    except httpx.HTTPStatusError as e:
        logger.error(f"Connection failure: HTTP {e.response.status_code} from Ollama - {e.response.text}")
        raise ValueError(f"Ollama returned HTTP error {e.response.status_code}.") from e
    except Exception as e:
        logger.error(f"Connection failure: Unexpected error - {e}")
        raise ValueError("An unexpected connection error occurred.") from e

    end_time = time.perf_counter()
    logger.info(f"Time taken by Ollama: {end_time - start_time:.2f} seconds using model: {settings.MODEL_NAME}")

    try:
        result = response.json()
        raw_content = result.get("message", {}).get("content", "")
    except json.JSONDecodeError as e:
        logger.error(f"Validation failure: Failed to parse top-level JSON from Ollama - {e}")
        raise ValueError("Ollama returned an invalid response structure.") from e

    try:
        parsed_content = json.loads(raw_content)
    except json.JSONDecodeError as e:
        logger.error(f"Validation failure: Output content is not valid JSON - '{raw_content}'")
        raise ValueError("Ollama failed to return valid JSON content.") from e

    try:
        filters = AIExtractedFilters(**parsed_content)
        return filters
    except Exception as e:
        logger.error(f"Validation failure: Parsed JSON does not match AIExtractedFilters schema - {e}")
        raise ValueError("Ollama output does not match the expected schema.") from e
