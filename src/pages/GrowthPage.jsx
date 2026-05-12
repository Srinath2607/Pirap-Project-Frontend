// src/pages/GrowthPage.jsx — Dedicated growth trends page with full chart + history
import { useState, useEffect } from 'react';
import { getGrowthHistory, getResumeHistory } from '../services/api';
import Sidebar from '../components/Sidebar';
import GrowthChart from '../components/GrowthChart';

export default function GrowthPage({ theme, onThemeToggle }) {
  const [growth, setGrowth] = useState([]);
  const [resumeHistory, setResumeHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getGrowthHistory(), getResumeHistory()])
      .then(([gRes, rRes]) => {
        setGrowth(gRes.data.history || []);
        setResumeHistory(rRes.data.history || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="app-layout">
      <Sidebar theme={theme} onThemeToggle={onThemeToggle} />
      <div className="main-content loading-screen" style={{ minHeight: '80vh' }}>
        <div className="spinner" /><p>Loading analytics history...</p>
      </div>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar theme={theme} onThemeToggle={onThemeToggle} />
      <main className="main-content">
        <div className="page-header">
          <h1>📈 Growth Analytics</h1>
          <p>Weekly trends across all your key placement metrics.</p>
        </div>

        {/* Main Growth Chart */}
        <div className="card mb-3">
          <div className="card-header">
            <h4 className="section-title" style={{ marginBottom: 0 }}>Weekly Growth Trends</h4>
            <span className="badge badge-accent">{growth.length} weeks tracked</span>
          </div>
          <GrowthChart history={growth} theme={theme} />
        </div>

        {/* Stats Grid */}
        {growth.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
            {[
              { label: 'Latest Resume Score', val: growth[growth.length - 1]?.resumeScore, unit: '/100', color: 'var(--primary-light)' },
              { label: 'Latest Risk Score', val: growth[growth.length - 1]?.riskScore, unit: '/100', color: 'var(--danger-light)' },
              { label: 'Latest Consistency', val: growth[growth.length - 1]?.consistencyScore, unit: '/100', color: 'var(--success)' },
              { label: 'Placement Probability', val: growth[growth.length - 1]?.placementProbability, unit: '%', color: 'var(--accent-light)' },
            ].map((stat) => (
              <div key={stat.label} className="card metric-card">
                <div className="card-title">{stat.label}</div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '2.2rem', fontWeight: 800, color: stat.color, marginTop: '0.5rem' }}>
                  {stat.val || 0}<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>{stat.unit}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Resume Score History Table */}
        {resumeHistory.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h4 className="section-title" style={{ marginBottom: 0 }}>Resume Score History</h4>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr>
                    {['Date', 'Total', 'Classification', 'Projects', 'Skill Match', 'Internship', 'Role'].map((h) => (
                      <th key={h} style={{ padding: '0.75rem 0.5rem', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, borderBottom: '1px solid var(--border-light)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {resumeHistory.map((entry, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)', transition: 'background 0.15s' }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-secondary)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <td style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem', fontWeight: 700, color: 'var(--primary-light)' }}>
                        {entry.totalScore}
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem' }}>
                        <span className={`badge badge-${entry.classification === 'Strong' ? 'success' : entry.classification === 'Moderate' ? 'warning' : 'danger'}`}>
                          {entry.classification}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem', color: 'var(--text-secondary)' }}>{entry.projectScore}</td>
                      <td style={{ padding: '0.75rem 0.5rem', color: 'var(--text-secondary)' }}>{entry.skillMatchScore}</td>
                      <td style={{ padding: '0.75rem 0.5rem', color: 'var(--text-secondary)' }}>{entry.internshipScore}</td>
                      <td style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                        {entry.snapshotRole || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {growth.length === 0 && resumeHistory.length === 0 && (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon">📊</div>
              <h3>No growth data yet</h3>
              <p>Visit your dashboard a few times to start building your growth timeline.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
