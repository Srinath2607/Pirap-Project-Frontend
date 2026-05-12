// src/components/ResumeUploader.jsx — Drag & drop PDF uploader with Gemini AI analysis
import { useState, useRef, useCallback } from 'react';
import { analyzeResume } from '../services/api';

export default function ResumeUploader({ onAnalysisComplete }) {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');
  const inputRef = useRef(null);

  const validateFile = (f) => {
    if (!f) return 'No file selected.';
    if (f.type !== 'application/pdf') return 'Only PDF files are supported.';
    if (f.size > 5 * 1024 * 1024) return 'File too large. Maximum size is 5MB.';
    return null;
  };

  const handleFile = useCallback((f) => {
    const err = validateFile(f);
    if (err) { setError(err); return; }
    setError('');
    setFile(f);
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    handleFile(f);
  }, [handleFile]);

  const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);

  const handleInputChange = (e) => {
    handleFile(e.target.files?.[0]);
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    setProgress('📤 Uploading resume...');

    try {
      const formData = new FormData();
      formData.append('resume', file);

      setProgress('🤖 Gemini AI is analyzing your resume...');
      const res = await analyzeResume(formData);

      setProgress('✅ Analysis complete!');
      setTimeout(() => setProgress(''), 1500);

      if (onAnalysisComplete) onAnalysisComplete(res.data);
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to analyze resume. Please try again.');
      setProgress('');
    } finally {
      setUploading(false);
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Drop Zone */}
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        style={{
          border: `2px dashed ${dragging ? 'var(--primary-light)' : file ? 'var(--success)' : 'var(--border-default)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '2.5rem 1.5rem',
          textAlign: 'center',
          cursor: uploading ? 'not-allowed' : 'pointer',
          background: dragging
            ? 'var(--primary-glow)'
            : file
            ? 'var(--success-glow)'
            : 'var(--bg-secondary)',
          transition: 'all 0.25s ease',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Animated shimmer when dragging */}
        {dragging && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.15), transparent)',
            animation: 'shimmer 1.5s infinite',
          }} />
        )}

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          style={{ display: 'none' }}
          onChange={handleInputChange}
          disabled={uploading}
        />

        {file ? (
          <div>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📄</div>
            <div style={{ fontWeight: 700, color: 'var(--success)', fontSize: '1rem', marginBottom: '0.25rem' }}>
              {file.name}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {formatSize(file.size)} · PDF
            </div>
            {!uploading && (
              <div
                style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', textDecoration: 'underline' }}
                onClick={(e) => { e.stopPropagation(); setFile(null); setError(''); }}
              >
                Remove
              </div>
            )}
          </div>
        ) : (
          <div>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>
              {dragging ? '🎯' : '📂'}
            </div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              {dragging ? 'Drop your resume here!' : 'Drag & drop your resume'}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              or click to browse
            </div>
            <div style={{
              display: 'inline-block',
              fontSize: '0.72rem',
              color: 'var(--text-muted)',
              padding: '0.2rem 0.6rem',
              border: '1px solid var(--border-light)',
              borderRadius: '999px',
            }}>
              PDF only · Max 5MB
            </div>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-error mt-2" style={{ fontSize: '0.82rem' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Progress */}
      {progress && (
        <div style={{
          marginTop: '0.75rem',
          padding: '0.75rem 1rem',
          background: 'var(--primary-glow)',
          border: '1px solid rgba(99,102,241,0.3)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.85rem',
          color: 'var(--primary-light)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          {uploading && (
            <div style={{
              width: 14, height: 14, borderRadius: '50%',
              border: '2px solid var(--primary-light)',
              borderTopColor: 'transparent',
              animation: 'spin 0.8s linear infinite',
              flexShrink: 0,
            }} />
          )}
          {progress}
        </div>
      )}

      {/* Analyze Button */}
      {file && !uploading && (
        <button
          className="btn btn-primary"
          onClick={handleAnalyze}
          style={{ width: '100%', marginTop: '1rem', gap: '0.5rem' }}
        >
          🤖 Analyze with Gemini AI
        </button>
      )}
    </div>
  );
}
