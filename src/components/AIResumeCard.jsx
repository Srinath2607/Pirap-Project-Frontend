// src/components/AIResumeCard.jsx — Premium Gemini AI resume analysis display card
import { useState } from 'react';

const atsColors = {
  'ATS-Friendly': { color: 'var(--success)', bg: 'var(--success-glow)', border: 'rgba(16,185,129,0.3)', icon: '✅' },
  'Needs Work':   { color: 'var(--warning)', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.3)',  icon: '⚠️' },
  'Poor':         { color: 'var(--danger)',  bg: 'var(--danger-glow)',   border: 'rgba(239,68,68,0.3)',   icon: '❌' },
};

function ScoreRing({ score, label, color }) {
  const radius = 30;
  const circ = 2 * Math.PI * radius;
  const filled = (score / 100) * circ;

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={radius} fill="none" stroke="var(--border-light)" strokeWidth="6" />
        <circle
          cx="40" cy="40" r={radius} fill="none"
          stroke={color} strokeWidth="6"
          strokeDasharray={`${filled} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 40 40)"
          style={{ transition: 'stroke-dasharray 1s ease' }}
        />
        <text x="40" y="44" textAnchor="middle" fill={color} fontSize="14" fontWeight="800" fontFamily="Outfit, sans-serif">
          {score}
        </text>
      </svg>
      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '-0.25rem' }}>{label}</div>
    </div>
  );
}

export default function AIResumeCard({ analysis, onUploadClick }) {
  const [activeTab, setActiveTab] = useState('overview');

  if (!analysis) {
    return (
      <div className="card" style={{
        background: 'linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(139,92,246,0.08) 100%)',
        border: '1px dashed rgba(99,102,241,0.4)',
      }}>
        <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🤖</div>
          <h3 style={{ marginBottom: '0.5rem', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            AI Resume Analysis
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
            Upload your resume and let Google Gemini AI give you an ATS score, detect your skills, identify gaps, and provide actionable feedback.
          </p>
          <button className="btn btn-primary" onClick={onUploadClick}>
            📄 Upload Resume & Analyze
          </button>
        </div>
      </div>
    );
  }

  const ats = atsColors[analysis.atsReadiness] || atsColors['Needs Work'];
  const tabs = ['overview', 'strengths', 'tips'];

  return (
    <div className="card">
      {/* Header */}
      <div className="card-header" style={{ marginBottom: '1rem' }}>
        <div>
          <h4 className="section-title" style={{ marginBottom: '0.15rem' }}>🤖 AI Resume Analysis</h4>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {analysis.originalFileName} · {new Date(analysis.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </div>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.4rem',
          padding: '0.35rem 0.9rem',
          background: ats.bg, border: `1px solid ${ats.border}`,
          borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700, color: ats.color,
        }}>
          {ats.icon} {analysis.atsReadiness}
        </div>
      </div>

      {/* Score Rings */}
      <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <ScoreRing score={analysis.atsScore} label="ATS Score" color="var(--primary-light)" />
        <ScoreRing score={analysis.formatScore} label="Format" color="var(--accent-light)" />
        <ScoreRing score={analysis.contentScore} label="Content" color="var(--success)" />
      </div>

      {/* Overall Feedback */}
      <div style={{
        padding: '0.85rem 1rem',
        background: 'var(--bg-secondary)',
        borderLeft: '3px solid var(--primary-light)',
        borderRadius: '0 var(--radius-md) var(--radius-md) 0',
        fontSize: '0.85rem',
        color: 'var(--text-secondary)',
        lineHeight: 1.65,
        marginBottom: '1.25rem',
        fontStyle: 'italic',
      }}>
        "{analysis.overallFeedback}"
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.3rem 0.85rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.78rem',
              fontWeight: 600,
              textTransform: 'capitalize',
              background: activeTab === tab ? 'var(--primary)' : 'transparent',
              color: activeTab === tab ? 'white' : 'var(--text-muted)',
              transition: 'all 0.2s ease',
            }}
          >
            {tab === 'overview' ? '📊 Overview' : tab === 'strengths' ? '💪 Strengths & Gaps' : '💡 Tips'}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div>
          {/* Experience Level + Detected Skills */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}>
            <span className="badge badge-accent">{analysis.experienceLevel}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {analysis.estimatedProjects} project{analysis.estimatedProjects !== 1 ? 's' : ''} detected
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>·</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {analysis.estimatedInternshipMonths} month{analysis.estimatedInternshipMonths !== 1 ? 's' : ''} experience
            </span>
          </div>

          <div style={{ marginBottom: '0.5rem' }}>
            <div className="text-xs text-muted mb-1">🧠 Skills Detected by AI ({analysis.detectedSkills?.length})</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {(analysis.detectedSkills || []).map((s) => (
                <span key={s} className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{s}</span>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <div className="text-xs text-muted mb-1">🔴 Missing Keywords for your role ({analysis.missingKeywords?.length})</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {(analysis.missingKeywords || []).map((s) => (
                <span key={s} className="badge badge-danger" style={{ fontSize: '0.7rem' }}>{s}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'strengths' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <div className="text-xs text-muted mb-2">✅ Strengths</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {(analysis.strengths || []).map((s, i) => (
                <div key={i} style={{
                  fontSize: '0.82rem', padding: '0.5rem 0.75rem',
                  background: 'var(--success-glow)',
                  border: '1px solid rgba(16,185,129,0.2)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-secondary)', lineHeight: 1.5,
                }}>
                  ✅ {s}
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted mb-2">⚠️ Weaknesses</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {(analysis.weaknesses || []).map((w, i) => (
                <div key={i} style={{
                  fontSize: '0.82rem', padding: '0.5rem 0.75rem',
                  background: 'var(--danger-glow)',
                  border: '1px solid rgba(239,68,68,0.2)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-secondary)', lineHeight: 1.5,
                }}>
                  ❌ {w}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'tips' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {(analysis.improvementTips || []).map((tip, i) => (
            <div key={i} style={{
              display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
              padding: '0.65rem 0.85rem',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-md)',
            }}>
              <div style={{
                minWidth: 24, height: 24, borderRadius: '50%',
                background: 'var(--gradient-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.72rem', fontWeight: 800, color: 'white', flexShrink: 0,
              }}>
                {i + 1}
              </div>
              <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {tip}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
