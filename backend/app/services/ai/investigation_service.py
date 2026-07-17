"""
Investigation Service.
Accepts matched search events, builds a compact Ollama prompt,
and returns an AI-generated investigation summary with a risk level.
"""
import json
import logging
import time
import httpx

from app.config.settings import settings
from app.schemas.investigation import InvestigationResponse, EventSummary

logger = logging.getLogger(__name__)

# Fields extracted from each event to build the prompt
_RELEVANT_FIELDS = (
    "timestamp", "computer", "provider", "event_id",
    "username", "process_name", "parent_process", "command_line",
)

_SYSTEM_PROMPT = (
    "You are a Windows threat hunting analyst.\n\n"
    "You will receive a list of security events from Elasticsearch.\n"
    "Your task is to:\n"
    "1. Write a concise investigation summary (2-4 sentences) describing what happened.\n"
    "2. Assign a risk level: Low, Medium, or High.\n\n"
    "Rules:\n"
    "- Return ONLY valid JSON.\n"
    "- Never return markdown or code fences.\n"
    "- Never return explanations outside the JSON.\n"
    "- Use this exact schema:\n"
    '{"summary": "...", "risk_level": "Low|Medium|High"}\n\n'
    "Risk Level Guidelines:\n"
    "- High: Encoded commands, lateral movement, credential dumping, bypassed policies.\n"
    "- Medium: Suspicious process chains, unusual parents, registry edits, failed logins.\n"
    "- Low: Expected system activity, known good processes, informational events.\n"
)


# Max characters for command_line field — keeps tokens low for 4k-context models
_CMD_MAX_LEN = 120


def _extract_compact_events(raw_events: list[dict], max_events: int = 10) -> list[dict]:
    """
    Extract only security-relevant fields from each event.
    - Caps at max_events to fit within Ollama's 4096-token context window.
    - Truncates long command lines.
    - Strips None values to minimise prompt size.
    """
    compact = []
    for event in raw_events[:max_events]:
        entry: dict = {}
        for field in _RELEVANT_FIELDS:
            value = event.get(field)
            if value is None:
                continue
            if field == "command_line" and isinstance(value, str) and len(value) > _CMD_MAX_LEN:
                value = value[:_CMD_MAX_LEN] + "…"
            entry[field] = value
        if entry:
            compact.append(entry)
    return compact


def _build_investigation_prompt(compact_events: list[dict]) -> list[dict]:
    """Build the Ollama chat messages list for the investigation task."""
    # Use compact (non-indented) JSON — one event per line — to minimise token usage
    events_lines = "\n".join(json.dumps(e) for e in compact_events)
    user_content = (
        f"Analyse the following {len(compact_events)} security event(s) "
        f"and return ONLY a JSON object with the schema above.\n\n"
        f"Events:\n{events_lines}"
    )
    return [
        {"role": "system", "content": _SYSTEM_PROMPT},
        {"role": "user", "content": user_content},
    ]


async def generate_investigation_summary(events: list[dict]) -> InvestigationResponse:
    """
    Main entry point for the investigation service.

    Args:
        events: Raw event dicts from Elasticsearch (from a SearchResponse).

    Returns:
        InvestigationResponse with summary and risk_level.

    Raises:
        ValueError: On Ollama connection failures or invalid AI output.
    """
    if not events:
        logger.warning("[Investigation] Received empty event list — returning default response.")
        return InvestigationResponse(
            summary="No events were provided for analysis.",
            risk_level="Low",
        )

    # Build compact prompt payload
    compact_events = _extract_compact_events(events)
    messages = _build_investigation_prompt(compact_events)

    payload = {
        "model": settings.MODEL_NAME,
        "messages": messages,
        "stream": False,
        "format": "json",
    }

    ollama_url = f"{settings.OLLAMA_URL}/api/chat"
    logger.info(f"[Investigation] Sending {len(compact_events)} event(s) to Ollama for analysis.")
    start_time = time.perf_counter()

    # Call Ollama
    try:
        async with httpx.AsyncClient(timeout=settings.AI_TIMEOUT) as client:
            response = await client.post(ollama_url, json=payload)
            response.raise_for_status()
    except httpx.ConnectError as e:
        logger.error(f"[Investigation] Cannot connect to Ollama at {settings.OLLAMA_URL}: {e}")
        raise ValueError("Ollama is unreachable. Ensure the server is running.") from e
    except httpx.TimeoutException as e:
        logger.error(f"[Investigation] Ollama request timed out after {settings.AI_TIMEOUT}s: {e}")
        raise ValueError("Ollama request timed out.") from e
    except httpx.HTTPStatusError as e:
        logger.error(f"[Investigation] Ollama returned HTTP {e.response.status_code}: {e.response.text}")
        raise ValueError(f"Ollama returned HTTP error {e.response.status_code}.") from e
    except Exception as e:
        logger.error(f"[Investigation] Unexpected Ollama error: {e}")
        raise ValueError("An unexpected error occurred communicating with the AI service.") from e

    elapsed = time.perf_counter() - start_time
    logger.info(f"[Investigation] Ollama responded in {elapsed:.2f}s using model: {settings.MODEL_NAME}")

    # Parse Ollama response
    try:
        result = response.json()
        raw_content = result.get("message", {}).get("content", "")
    except (json.JSONDecodeError, AttributeError) as e:
        logger.error(f"[Investigation] Failed to parse top-level Ollama response: {e}")
        raise ValueError("Ollama returned an invalid response structure.") from e

    try:
        parsed = json.loads(raw_content)
    except json.JSONDecodeError as e:
        logger.error(f"[Investigation] Ollama content is not valid JSON: '{raw_content}'")
        raise ValueError("Ollama failed to return valid JSON content.") from e

    # Validate against response schema
    try:
        investigation = InvestigationResponse(**parsed)
    except Exception as e:
        logger.error(f"[Investigation] Parsed JSON does not match InvestigationResponse schema: {e}")
        raise ValueError("Ollama output does not match the expected schema.") from e

    logger.info(
        f"[Investigation] Summary generated. Risk Level: {investigation.risk_level}. "
        f"Events analysed: {len(compact_events)}."
    )
    return investigation
