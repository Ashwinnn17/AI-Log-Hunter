"""
File validation utilities for upload processing.
Handles file type checks, size validation, and content verification.
"""
import json
from typing import Tuple
from fastapi import UploadFile


# Maximum file size: 50 MB
MAX_FILE_SIZE_BYTES: int = 50 * 1024 * 1024

# Allowed file extensions
ALLOWED_EXTENSIONS: set = {".json"}

# Allowed MIME types for JSON files
ALLOWED_MIME_TYPES: set = {
    "application/json",
    "text/json",
    "text/plain",       # Some systems send .json as text/plain
    "application/octet-stream",  # Fallback when browser can't detect type
}


def validate_file_extension(filename: str) -> Tuple[bool, str]:
    """
    Check if the file has a supported extension.

    Args:
        filename: The original filename from the upload.

    Returns:
        Tuple of (is_valid, error_message).
    """
    if not filename:
        return False, "No filename provided."

    extension = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if extension not in ALLOWED_EXTENSIONS:
        return False, f"Unsupported file type '{extension}'. Only .json files are accepted."

    return True, ""


def validate_file_not_empty(content: bytes) -> Tuple[bool, str]:
    """
    Check that the file is not empty.

    Args:
        content: Raw bytes of the uploaded file.

    Returns:
        Tuple of (is_valid, error_message).
    """
    if not content or len(content) == 0:
        return False, "The uploaded file is empty."

    return True, ""


def validate_file_size(content: bytes) -> Tuple[bool, str]:
    """
    Check that the file does not exceed the maximum allowed size.

    Args:
        content: Raw bytes of the uploaded file.

    Returns:
        Tuple of (is_valid, error_message).
    """
    if len(content) > MAX_FILE_SIZE_BYTES:
        size_mb = len(content) / (1024 * 1024)
        return False, f"File size ({size_mb:.1f} MB) exceeds maximum allowed size (50 MB)."

    return True, ""


def validate_json_content(content: bytes) -> Tuple[bool, str, any]:
    """
    Attempt to parse the file content as valid JSON.
    Gracefully handles UTF-8, UTF-8 with BOM (utf-8-sig), and UTF-16 encodings.

    Args:
        content: Raw bytes of the uploaded file.

    Returns:
        Tuple of (is_valid, error_message, parsed_data).
    """
    # Try common encodings in order of likelihood
    for encoding in ["utf-8-sig", "utf-8", "utf-16", "utf-16-le", "latin-1"]:
        try:
            decoded = content.decode(encoding)
            parsed = json.loads(decoded)
            return True, "", parsed
        except (UnicodeDecodeError, json.JSONDecodeError, ValueError):
            continue

    return False, "File is not valid JSON or uses an unsupported text encoding.", None


async def validate_upload(file: UploadFile) -> Tuple[bool, str, any]:
    """
    Run all validation checks on an uploaded file.

    Args:
        file: The FastAPI UploadFile object.

    Returns:
        Tuple of (is_valid, error_message, parsed_json_data).
    """
    # 1. Check filename / extension
    is_valid, error = validate_file_extension(file.filename)
    if not is_valid:
        return False, error, None

    # 2. Read file content
    content = await file.read()

    # 3. Check for empty file
    is_valid, error = validate_file_not_empty(content)
    if not is_valid:
        return False, error, None

    # 4. Check file size
    is_valid, error = validate_file_size(content)
    if not is_valid:
        return False, error, None

    # 5. Parse and validate JSON
    is_valid, error, parsed = validate_json_content(content)
    if not is_valid:
        return False, error, None

    return True, "", parsed
