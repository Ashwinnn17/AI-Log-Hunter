"""
Reports API Endpoints.
GET  /reports                           — List all generated reports.
GET  /reports/{report_id}/export/json   — Export report events as JSON.
GET  /reports/{report_id}/export/csv    — Export report events as CSV.
GET  /reports/{report_id}/download/pdf  — Download report as a text-PDF.
"""
import logging

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, HTTPException, status
# pyrefly: ignore [missing-import]
from fastapi.responses import Response, JSONResponse

from app.schemas.reports import ReportsListResponse
from app.services import reports_service

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get(
    "/reports",
    response_model=ReportsListResponse,
    status_code=status.HTTP_200_OK,
    summary="List All Reports",
    description="Returns a list of all auto-generated threat hunting reports, newest first.",
    tags=["Reports"],
)
def list_reports():
    """GET /reports — Return all stored report metadata."""
    logger.info("[Reports API] Listing all reports.")
    result = reports_service.list_reports()
    logger.info(f"[Reports API] Returning {result.total} report(s).")
    return result


@router.get(
    "/reports/{report_id}/export/json",
    status_code=status.HTTP_200_OK,
    summary="Export Report as JSON",
    description="Download the events in a report as a JSON file.",
    tags=["Reports"],
)
def export_json(report_id: str):
    """GET /reports/{id}/export/json — Stream a report as JSON."""
    logger.info(f"[Reports API] JSON export requested for report '{report_id}'.")
    json_str = reports_service.export_as_json(report_id)
    if json_str is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report '{report_id}' not found.",
        )
    return Response(
        content=json_str,
        media_type="application/json",
        headers={"Content-Disposition": f'attachment; filename="report-{report_id}.json"'},
    )


@router.get(
    "/reports/{report_id}/export/csv",
    status_code=status.HTTP_200_OK,
    summary="Export Report as CSV",
    description="Download the events in a report as a CSV file.",
    tags=["Reports"],
)
def export_csv(report_id: str):
    """GET /reports/{id}/export/csv — Stream a report as CSV."""
    logger.info(f"[Reports API] CSV export requested for report '{report_id}'.")
    csv_str = reports_service.export_as_csv(report_id)
    if csv_str is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report '{report_id}' not found.",
        )
    return Response(
        content=csv_str,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="report-{report_id}.csv"'},
    )


@router.get(
    "/reports/{report_id}/download/pdf",
    status_code=status.HTTP_200_OK,
    summary="Download Report as PDF",
    description="Download a formatted text report with a PDF content-type header.",
    tags=["Reports"],
)
def download_pdf(report_id: str):
    """GET /reports/{id}/download/pdf — Stream a text-based report as PDF."""
    logger.info(f"[Reports API] PDF download requested for report '{report_id}'.")
    pdf_bytes = reports_service.export_as_text_pdf(report_id)
    if pdf_bytes is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report '{report_id}' not found.",
        )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="report-{report_id}.pdf"'},
    )
