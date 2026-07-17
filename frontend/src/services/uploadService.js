/* ===================================================
   Upload Service — Dedicated Axios service for file uploads.
   Handles the POST /upload call and error mapping.
   =================================================== */
import api from './api';

/**
 * Upload a log file to the backend for processing.
 *
 * @param {File} file – The file object from the file input.
 * @param {function} onProgress – Optional callback receiving upload percentage (0-100).
 * @returns {Promise<object>} The parsed upload response from the backend.
 */
export async function uploadLogFile(file, onProgress) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });

  return response.data;
}

/**
 * Map backend error responses or network errors into user-friendly messages.
 *
 * @param {Error} error – The Axios error object.
 * @returns {string} A friendly error message.
 */
export function getUploadErrorMessage(error) {
  // Server responded with an error status
  if (error.response) {
    const status = error.response.status;
    const detail = error.response.data?.detail;

    if (status === 400 && detail) {
      return detail; // Validation error from the backend (invalid JSON, wrong type, etc.)
    }
    if (status === 413) {
      return 'The file is too large. Maximum allowed size is 50 MB.';
    }
    if (status === 500) {
      return 'An unexpected server error occurred. Please try again.';
    }
    return `Server error (${status}). Please try again later.`;
  }

  // Request was made but no response received
  if (error.request) {
    return 'Unable to reach the server. Please check that the backend is running on port 8000.';
  }

  // Something else went wrong
  return error.message || 'An unknown error occurred during upload.';
}
