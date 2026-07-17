"""
Upload API route — handles POST /upload.
All business logic is delegated to the upload service.
"""
from fastapi import APIRouter, UploadFile, File, HTTPException

from app.services.upload_service import process_upload

router = APIRouter(tags=["Upload"])


@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    """
    Upload a Windows Event Log / Sysmon log file (.json).

    - Validates the file (extension, size, JSON validity)
    - Parses and normalizes the events
    - Returns an import summary with first 5 sample events

    Args:
        file: The uploaded file (multipart/form-data field named 'file').

    Returns:
        Upload summary with status, filename, event count, log type, and samples.
    """
    try:
        result = await process_upload(file)
        return result
    except ValueError as e:
        # Validation or parsing errors → 400 Bad Request
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        # Unexpected errors → 500 Internal Server Error
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred: {str(e)}")
