"""
Upload service — orchestrates validation, parsing, and normalization
of uploaded log files. Keeps the API route thin.
"""
from typing import Dict, Any
from fastapi import UploadFile

from app.utils.file_validator import validate_upload
from app.services.parser_service import parse_events, detect_log_type, normalize_event
from app.services.elasticsearch_service import bulk_index_events
from app.config.elasticsearch import es_settings
from app.schemas.upload import UploadResponse, SampleEvent


async def process_upload(file: UploadFile) -> Dict[str, Any]:
    """
    Full upload pipeline:
      1. Validate the file (extension, size, emptiness, JSON validity)
      2. Parse the JSON into a list of raw events
      3. Detect whether the logs are Sysmon or Windows Security
      4. Normalize every event into the common schema
      5. Bulk index into Elasticsearch
      6. Return the upload summary with the first 5 sample events

    Args:
        file: The FastAPI UploadFile from the request.

    Returns:
        A dict matching the UploadResponse schema.

    Raises:
        ValueError: If validation fails (message contains the reason).
    """
    # Step 1 — Validate the uploaded file
    is_valid, error_msg, parsed_json = await validate_upload(file)
    if not is_valid:
        raise ValueError(error_msg)

    # Step 2 — Parse raw JSON into a flat list of event dicts
    raw_events = parse_events(parsed_json)

    if len(raw_events) == 0:
        raise ValueError("The file contains no events to import.")

    # Step 3 — Detect log type
    log_type = detect_log_type(raw_events)

    # Step 4 — Normalize all events
    normalized = []
    for raw_event in raw_events:
        norm = normalize_event(raw_event)
        norm["log_type"] = log_type
        normalized.append(norm)

    # Step 5 — Bulk index into Elasticsearch
    events_indexed = bulk_index_events(normalized)

    # Step 6 — Build the response with first 5 sample events
    sample = []
    for event in normalized[:5]:
        sample.append(SampleEvent(
            timestamp=event.get("timestamp"),
            event_id=event.get("event_id"),
            computer=event.get("computer"),
            username=event.get("username"),
            process_name=event.get("process_name"),
        ))

    response = UploadResponse(
        status="success",
        filename=file.filename,
        events_imported=len(normalized),
        events_indexed=events_indexed,
        index_name=es_settings.INDEX_NAME,
        log_type=log_type,
        sample_events=sample,
    )

    return response.model_dump()
