/* ===================================================
   useUpload — Custom hook for the Data Import page.
   Manages file selection, upload state, results, and errors.
   =================================================== */
import { useState, useCallback } from 'react';
import { uploadLogFile, getUploadErrorMessage } from '../services/uploadService';

const UPLOAD_CACHE_KEY = 'ai_log_hunter_last_upload';

export function useUpload() {
  /* ---- State ---- */
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState(() => {
    try {
      const cached = sessionStorage.getItem(UPLOAD_CACHE_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [error, setError] = useState(null);

  /**
   * Set the file the user selected (via browse or drag-drop).
   * Clears any previous error.
   */
  const selectFile = useCallback((file) => {
    setSelectedFile(file);
    setError(null);
    setUploadProgress(0);
  }, []);

  /**
   * Upload the currently selected file to the backend.
   * Tracks progress and handles success / error states.
   */
  const handleUpload = useCallback(async () => {
    if (!selectedFile) {
      setError('Please select a file first.');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError(null);
    setUploadResult(null);

    try {
      const result = await uploadLogFile(selectedFile, (percent) => {
        setUploadProgress(percent);
      });
      setUploadResult(result);
      try {
        sessionStorage.setItem(UPLOAD_CACHE_KEY, JSON.stringify(result));
      } catch (e) {
        console.warn('Failed to cache upload result:', e);
      }
      setSelectedFile(null); // Clear the selected file after success
    } catch (err) {
      const message = getUploadErrorMessage(err);
      setError(message);
    } finally {
      setUploading(false);
    }
  }, [selectedFile]);

  /**
   * Reset all state to allow a new upload.
   */
  const resetUpload = useCallback(() => {
    setSelectedFile(null);
    setUploading(false);
    setUploadProgress(0);
    setUploadResult(null);
    setError(null);
    try {
      sessionStorage.removeItem(UPLOAD_CACHE_KEY);
    } catch (e) {
      console.warn('Failed to clear cached upload result:', e);
    }
  }, []);

  return {
    selectedFile,
    uploading,
    uploadProgress,
    uploadResult,
    error,
    selectFile,
    handleUpload,
    resetUpload,
  };
}
