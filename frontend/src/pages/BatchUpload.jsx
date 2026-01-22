import { useState } from 'react';
import { batchApi } from '../services/api';
import { settings } from '../config/settings';

export default function BatchUpload() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [positionType, setPositionType] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await batchApi.verifyPassword(password);
      setIsAuthenticated(true);
    } catch (err) {
      setError('Invalid password');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files).filter(
      (file) => file.type === 'application/pdf'
    );
    setFiles(selectedFiles);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError('');
    setResults(null);

    if (files.length === 0) {
      setError('Please select at least one PDF file');
      return;
    }

    if (!positionType) {
      setError('Please select a position type');
      return;
    }

    setLoading(true);

    try {
      const response = await batchApi.uploadResumes(files, positionType, password);
      setResults(response.data);
      setFiles([]);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload resumes');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container">
        <div className="card" style={{ maxWidth: '400px', margin: '60px auto' }}>
          <h2 style={{ marginBottom: '24px' }}>Batch Resume Upload</h2>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>
            Enter the batch upload password to continue.
          </p>
          {error && <p className="error-message" style={{ marginBottom: '16px' }}>{error}</p>}
          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Verifying...' : 'Continue'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Batch Resume Upload</h1>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Upload Multiple Resumes</h3>
        <p style={{ color: '#6b7280', marginBottom: '24px' }}>
          Select a folder containing PDF resumes. All resumes will be uploaded with the specified position type.
        </p>

        {error && <p className="error-message" style={{ marginBottom: '16px' }}>{error}</p>}

        <form onSubmit={handleUpload}>
          <div className="form-group">
            <label htmlFor="positionType">Position Type (required)</label>
            <select
              id="positionType"
              value={positionType}
              onChange={(e) => setPositionType(e.target.value)}
              required
            >
              <option value="">Select position type...</option>
              {settings.POSITION_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="files">Select Resume Folder</label>
            <div style={{ position: 'relative' }}>
              <input
                type="file"
                id="files"
                accept=".pdf"
                multiple
                webkitdirectory=""
                directory=""
                onChange={handleFileSelect}
                style={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  opacity: 0,
                  cursor: 'pointer',
                }}
              />
              <div style={{
                padding: '12px 16px',
                border: '2px dashed #d1d5db',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
              }}>
                <span className="btn btn-secondary" style={{ pointerEvents: 'none' }}>
                  Choose Folder
                </span>
                <span style={{ color: '#6b7280' }}>
                  {files.length > 0 ? `${files.length} PDF file(s) selected` : 'No folder selected'}
                </span>
              </div>
            </div>
            <p style={{ fontSize: '14px', color: '#6b7280', marginTop: '8px' }}>
              Select a folder containing PDF files. Only PDF files will be processed.
            </p>
          </div>

          {files.length > 0 && (
            <div style={{ marginBottom: '16px', padding: '12px', background: '#f0f0eb', borderRadius: '8px' }}>
              <p style={{ fontWeight: 600, marginBottom: '8px' }}>
                {files.length} PDF file(s) selected:
              </p>
              <ul style={{ maxHeight: '200px', overflow: 'auto', fontSize: '14px' }}>
                {files.map((file, index) => (
                  <li key={index} style={{ padding: '4px 0' }}>{file.name}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || files.length === 0}
            style={{ marginTop: '16px' }}
          >
            {loading ? 'Uploading...' : `Upload ${files.length} Resume(s)`}
          </button>
        </form>
      </div>

      {results && (
        <div className="card" style={{ marginTop: '24px' }}>
          <h3 style={{ marginBottom: '16px', color: results.failedCount === 0 ? '#16a34a' : '#d90b1c' }}>
            Upload Results
          </h3>
          <p style={{ marginBottom: '16px' }}>
            <strong>Successful:</strong> {results.successCount} |
            <strong> Failed:</strong> {results.failedCount}
          </p>

          {results.results.success.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ marginBottom: '8px', color: '#16a34a' }}>Successfully Added:</h4>
              <ul style={{ maxHeight: '200px', overflow: 'auto', fontSize: '14px' }}>
                {results.results.success.map((item, index) => (
                  <li key={index} style={{ padding: '4px 0' }}>
                    {item.filename} - {item.name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {results.results.failed.length > 0 && (
            <div>
              <h4 style={{ marginBottom: '8px', color: '#d90b1c' }}>Failed:</h4>
              <ul style={{ maxHeight: '200px', overflow: 'auto', fontSize: '14px' }}>
                {results.results.failed.map((item, index) => (
                  <li key={index} style={{ padding: '4px 0' }}>
                    {item.filename} - {item.error}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
