"""
Reports Service.
Maintains an in-memory store of reports that are auto-generated
whenever a search or AI-search is executed successfully.
Supports listing, JSON export, CSV export, and text-based PDF export.
"""
import csv
import io
import json
import logging
import uuid
from datetime import datetime, timezone
from typing import List, Optional

from app.schemas.reports import ReportMeta, ReportsListResponse

logger = logging.getLogger(__name__)

# ── In-memory report store ────────────────────────────────────────────────────
# Key: report_id (str) → value: dict{"meta": ReportMeta, "events": list[dict]}
_STORE: dict[str, dict] = {}


# ── Public helpers ────────────────────────────────────────────────────────────

def save_report(
    *,
    title: str,
    description: str,
    report_type: str,
    events: list[dict],
    query_description: Optional[str] = None,
) -> ReportMeta:
    """
    Persist a new report in the in-memory store and return its metadata.
    Called automatically after a successful search.
    """
    report_id = f"rpt-{uuid.uuid4().hex[:8]}"
    now = datetime.now(timezone.utc).isoformat()

    meta = ReportMeta(
        id=report_id,
        title=title,
        description=description,
        createdAt=now,
        type=report_type,
        status="Completed",
        event_count=len(events),
        query_description=query_description,
    )

    _STORE[report_id] = {"meta": meta, "events": events}
    logger.info(f"[Reports] Saved report '{report_id}' — {len(events)} event(s).")
    return meta


def list_reports() -> ReportsListResponse:
    """Return all stored reports sorted by creation time (newest first)."""
    sorted_reports: List[ReportMeta] = sorted(
        [v["meta"] for v in _STORE.values()],
        key=lambda r: r.createdAt,
        reverse=True,
    )
    return ReportsListResponse(reports=sorted_reports, total=len(sorted_reports))


def get_report_events(report_id: str) -> Optional[list[dict]]:
    """Return the raw events list for a report, or None if not found."""
    entry = _STORE.get(report_id)
    return entry["events"] if entry else None


def export_as_json(report_id: str) -> Optional[str]:
    """
    Serialize a report's events as a JSON string.
    Returns None if the report does not exist.
    """
    entry = _STORE.get(report_id)
    if not entry:
        return None
    return json.dumps(
        {"report": entry["meta"].model_dump(), "events": entry["events"]},
        indent=2,
        default=str,
    )


def export_as_csv(report_id: str) -> Optional[str]:
    """
    Serialize a report's events as a CSV string.
    Returns None if the report does not exist.
    """
    entry = _STORE.get(report_id)
    if not entry:
        return None

    events = entry["events"]
    if not events:
        return ""

    output = io.StringIO()
    # Use all keys from the first event as headers; fill missing with empty string
    fieldnames = list(events[0].keys()) if events else []
    writer = csv.DictWriter(output, fieldnames=fieldnames, extrasaction="ignore")
    writer.writeheader()
    for event in events:
        writer.writerow({k: (event.get(k) or "") for k in fieldnames})

    return output.getvalue()


def export_as_text_pdf(report_id: str) -> Optional[bytes]:
    """
    Generate a minimal plain-text report file returned with a PDF content-type.
    No external dependencies required.
    Returns raw bytes, or None if the report does not exist.
    """
    entry = _STORE.get(report_id)
    if not entry:
        return None

    meta: ReportMeta = entry["meta"]
    events = entry["events"]

    lines = [
        "=" * 72,
        f"  AI LOG HUNTER — THREAT HUNTING REPORT",
        "=" * 72,
        "",
        f"  Report ID   : {meta.id}",
        f"  Title       : {meta.title}",
        f"  Type        : {meta.type}",
        f"  Status      : {meta.status}",
        f"  Created     : {meta.createdAt}",
        f"  Events      : {meta.event_count}",
        "",
        f"  Description : {meta.description}",
        "",
        "-" * 72,
        "  EVENTS",
        "-" * 72,
        "",
    ]

    for i, event in enumerate(events, start=1):
        lines.append(f"  [{i}]")
        for k, v in event.items():
            if v is not None:
                lines.append(f"    {k:<22}: {v}")
        lines.append("")

    lines += [
        "=" * 72,
        "  END OF REPORT",
        "=" * 72,
    ]

    return "\n".join(lines).encode("utf-8")
