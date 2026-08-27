"""
Reports Service.
Maintains an in-memory store of reports that are auto-generated
whenever a search or AI-search is executed successfully.
Supports listing, JSON export, CSV export, and PDF export.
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
    logger.info(f"[Reports] Saved report '{report_id}' - {len(events)} event(s).")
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


# ── PDF generation ─────────────────────────────────────────────────────────────

def _build_minimal_pdf(lines: list[str]) -> bytes:
    """
    Build a syntactically valid minimal PDF from a list of text lines.
    Uses only Python stdlib — no external dependencies.
    Returns bytes that begin with the required PDF magic bytes: %PDF-1.4

    Structure:
      Object 1 — Catalog
      Object 2 — Pages tree
      Object 3 — Page (Letter, 612x792 pts)
      Object 4 — Font (Courier Type1, always available in PDF readers)
      Object 5 — Content stream with one Td/Tj pair per text line
      xref table + trailer
    """

    # Escape PDF string literal special characters
    def _esc(text: str) -> str:
        return (
            text
            .replace("\\", "\\\\")
            .replace("(", "\\(")
            .replace(")", "\\)")
        )

    # ── Content stream ──────────────────────────────────────────────────────
    FONT_SIZE = 9
    LINE_HEIGHT = 12   # points between baselines
    MARGIN_LEFT = 30
    START_Y = 760      # y-coordinate of first text line on page

    ops: list[str] = [
        "BT",
        f"/F1 {FONT_SIZE} Tf",
        f"{MARGIN_LEFT} {START_Y} Td",
    ]
    first = True
    for line in lines:
        if first:
            first = False
        else:
            ops.append(f"0 -{LINE_HEIGHT} Td")
        ops.append(f"({_esc(line)}) Tj")
    ops.append("ET")

    stream_content: bytes = "\n".join(ops).encode("latin-1")
    stream_len = len(stream_content)

    # ── PDF objects ─────────────────────────────────────────────────────────
    obj1 = b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"
    obj2 = b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"
    obj3 = (
        b"3 0 obj\n"
        b"<< /Type /Page /Parent 2 0 R\n"
        b"   /MediaBox [0 0 612 792]\n"
        b"   /Resources << /Font << /F1 4 0 R >> >>\n"
        b"   /Contents 5 0 R\n"
        b">>\nendobj\n"
    )
    obj4 = b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n"
    obj5_head = f"5 0 obj\n<< /Length {stream_len} >>\nstream\n".encode("latin-1")
    obj5_tail = b"\nendstream\nendobj\n"

    # ── Assemble body, tracking byte offsets for xref ───────────────────────
    # The binary comment after the header marks the file as binary (required by
    # the PDF spec so that transfer agents don't mangle it as text).
    header = b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"
    body = header
    offsets: list[int] = []

    offsets.append(len(body))   # obj 1
    body += obj1
    offsets.append(len(body))   # obj 2
    body += obj2
    offsets.append(len(body))   # obj 3
    body += obj3
    offsets.append(len(body))   # obj 4
    body += obj4
    offsets.append(len(body))   # obj 5
    body += obj5_head + stream_content + obj5_tail

    xref_offset = len(body)
    num_objects = 5

    # ── Cross-reference table ────────────────────────────────────────────────
    xref_lines: list[bytes] = [
        b"xref\n",
        f"0 {num_objects + 1}\n".encode(),
        b"0000000000 65535 f \n",  # free entry for object 0
    ]
    for off in offsets:
        xref_lines.append(f"{off:010d} 00000 n \n".encode())

    # ── Trailer ──────────────────────────────────────────────────────────────
    trailer = (
        f"trailer\n<< /Size {num_objects + 1} /Root 1 0 R >>\n"
        f"startxref\n{xref_offset}\n"
        f"%%EOF\n"
    ).encode("latin-1")

    return body + b"".join(xref_lines) + trailer


def export_as_text_pdf(report_id: str) -> Optional[bytes]:
    """
    Generate a real, minimal PDF document from a stored report.
    Uses only Python stdlib — no external PDF library required.
    Returns valid PDF bytes starting with %PDF-1.4, or None if the report
    does not exist.
    """
    entry = _STORE.get(report_id)
    if not entry:
        return None

    meta: ReportMeta = entry["meta"]
    events = entry["events"]

    lines: list[str] = [
        "=" * 72,
        "  AI LOG HUNTER - THREAT HUNTING REPORT",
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
                # Strip non-ASCII so the PDF content stream stays valid latin-1
                safe_v = str(v).encode("ascii", errors="replace").decode("ascii")
                safe_k = str(k).encode("ascii", errors="replace").decode("ascii")
                lines.append(f"    {safe_k:<22}: {safe_v}")
        lines.append("")

    lines += [
        "=" * 72,
        "  END OF REPORT",
        "=" * 72,
    ]

    pdf_bytes = _build_minimal_pdf(lines)
    logger.info(
        "[Reports] PDF generated for '%s' — %d bytes, header: %r",
        report_id, len(pdf_bytes), pdf_bytes[:8],
    )
    return pdf_bytes
