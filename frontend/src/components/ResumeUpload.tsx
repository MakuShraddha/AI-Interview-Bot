import React, { useState } from 'react';
import axios from 'axios';
import './ResumeUpload.css';

interface ResumeUploadProps {
  onResumeUploaded: (resumeId: string, data: any) => void;
}

export const ResumeUpload: React.FC<ResumeUploadProps> = ({ onResumeUploaded }) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const isPdf = selectedFile.type === 'application/pdf' || selectedFile.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        setError('Please upload a PDF file');
        return;
      }
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const response = await axios.post('/api/resume/upload', formData);

      if (response.data.success) {
        setSuccess(true);
        setFile(null);
        onResumeUploaded(response.data.resumeId, response.data.data);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.details || err.response?.data?.error || err.message || 'Failed to upload resume'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="resume-upload">
      <div className="upload-card">
        <h2>Upload your resume</h2>
        <p>Upload a PDF resume to begin the AI interview</p>

        <div className="file-input-wrapper">
          <input
            id="resume-upload-input"
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            disabled={loading}
            className="file-input"
          />
          <label htmlFor="resume-upload-input" className="file-label">
            {file ? file.name : 'Choose PDF file...'}
          </label>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">Resume uploaded successfully!</div>}

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="upload-btn"
        >
          {loading ? 'Uploading...' : 'Upload Resume'}
        </button>
      </div>
    </div>
  );
};
