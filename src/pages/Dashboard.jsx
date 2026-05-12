// src/pages/Dashboard.jsx — Main analytics dashboard with all 8 cards
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboard, getGrowthHistory, getTasks, getLatestResumeAnalysis } from '../services/api';
import Sidebar from '../components/Sidebar';
import ResumeGauge from '../components/ResumeGauge';
import GrowthChart from '../components/GrowthChart';
import SkillHeatmap from '../components/SkillHeatmap';
import RoadmapSection from '../components/RoadmapSection';
import AIResumeCard from '../components/AIResumeCard';
import './Dashboard.css';

export default function Dashboard({ theme, onThemeToggle }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [dashData, setDashData] = useState(null);
  const [growth, setGrowth] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [dashRes, growthRes, tasksRes, resumeRes] = await Promise.all([
        getDashboard(),
        getGrowthHistory(),
        getTasks(),
        getLatestResumeAnalysis().catch(() => ({ data: { analysis: null } })),
      ]);
      setDashData(dashRes.data.dashboard);
      setGrowth(growthRes.data.history || []);
      setTasks(tasksRes.data.tasks || []);
      setResumeAnalysis(resumeRes.data.analysis || null);
      setError('');
    } catch (err) {
      if (err.response?.data?.needsSetup) {
        navigate('/setup');
      } else {
        setError(err.response?.data?.message || 'Failed to load analytics.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigate]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  if (loading) {
    return (
      <div className="app-layout">
        <Sidebar theme={theme} onThemeToggle={onThemeToggle} />
        <div className="main-content">
          <div className="loading-screen" style={{ minHeight: '80vh' }}>
            <div className="spinner" />
            <p style={{ color: 'var(--text-muted)' }}>Computing your analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  const d = dashData;
  const riskColorMap = { Low: 'success', Moderate: 'warning', High: 'danger' };
  const riskLevel = d?.risk?.riskLevel || 'Low';
  const riskColor = riskColorMap[riskLevel];

  return (
    <div className="app-layout">
      <Sidebar theme={theme} onThemeToggle={onThemeToggle} />

      <main className="main-content">
        {/* Page Header */}
        <div className="page-header">
          <div className="flex-between">
            <div>
              <h1>
                Welcome back,{' '}
                <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  {user?.name?.split(' ')[0] || 'Student'}
                </span>{' '}
                👋
              </h1>
              <p>Your placement intelligence report - updated live on each visit.</p>
            </div>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => fetchAll(true)}
              disabled={refreshing}
              style={{ flexShrink: 0 }}
            >
              {refreshing ? '🔄 Refreshing...' : '🔄 Refresh'}
            </button>
          </div>
        </div>

        {error && <div className="alert alert-error mb-3">⚠️ {error}</div>}

        {d && (
          <>
            {/* ======= ROW 1: Top KPI Cards ======= */}
            <div className="dashboard-top-row stagger">
              {/* Resume Score */}
              <div className="card metric-card">
                <div className="card-header">
                  <div className="card-title">Resume Score</div>
                  <div className="metric-icon primary">📄</div>
                </div>
                <ResumeGauge
                  score={d.resumeScore?.totalScore || 0}
                  classification={d.resumeScore?.classification || 'Weak'}
                />
                <div className="score-breakdown">
                  {[
                    { label: 'Projects', val: d.resumeScore?.projectScore, weight: '30%' },
                    { label: 'Skill Match', val: d.resumeScore?.skillMatchScore, weight: '40%' },
                    { label: 'Internship', val: d.resumeScore?.internshipScore, weight: '30%' },
                  ].map((item) => (
                    <div key={item.label} className="score-row">
                      <span className="text-xs text-muted">{item.label} <span style={{ opacity: 0.6 }}>({item.weight})</span></span>
                      <div style={{ flex: 1, margin: '0 0.5rem' }}>
                        <div className="progress-bar" style={{ height: 5 }}>
                          <div className="progress-fill" style={{ width: `${item.val}%`, background: 'var(--gradient-primary)' }} />
                        </div>
                      </div>
                      <span className="text-xs font-bold" style={{ color: 'var(--primary-light)' }}>{item.val}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Indicator */}
              <div className="card metric-card">
                <div className="card-header">
                  <div className="card-title">Placement Risk</div>
                  <div className={`metric-icon ${riskColor}`}>⚡</div>
                </div>
                <div className="risk-display">
                  <div className={`risk-badge risk-${riskLevel.toLowerCase()}`}>
                    <div className={`risk-dot ${riskLevel.toLowerCase()}`} />
                    {riskLevel} Risk
                  </div>
                  <div className="card-value" style={{ color: `var(--${riskColor})`, marginTop: '0.5rem' }}>
                    {d.risk?.riskScore || 0}
                  </div>
                  <div className="text-xs text-muted mb-2">/ 100 risk points</div>

                  <div className="risk-factor">
                    <span className="text-xs text-muted">Primary Factor:</span>
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {d.risk?.primaryRiskFactor}
                    </span>
                  </div>

                  <div className="risk-suggestion">
                    💡 {d.risk?.suggestion}
                  </div>
                </div>
              </div>

              {/* Placement Probability */}
              <div className="card metric-card" style={{ background: 'var(--gradient-primary)', border: 'none' }}>
                <div className="card-header">
                  <div className="card-title" style={{ color: 'rgba(255,255,255,0.7)' }}>3-Month Placement Probability</div>
                  <span style={{ fontSize: '1.4rem' }}>🎯</span>
                </div>
                <div className="probability-display">
                  <div className="probability-value animate-count">
                    {d.probability?.probability || 0}%
                  </div>
                  <div className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', margin: '0.5rem auto' }}>
                    {d.probability?.band}
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)', marginTop: '0.5rem', textAlign: 'center', lineHeight: 1.5 }}>
                    {d.probability?.forecastMessage}
                  </p>
                </div>

                {/* Breakdown */}
                <div className="prob-breakdown">
                  {[
                    { label: 'Resume (50%)', val: d.probability?.breakdown?.resumeContribution },
                    { label: 'Consistency (30%)', val: d.probability?.breakdown?.consistencyContribution },
                    { label: 'Low Risk (20%)', val: d.probability?.breakdown?.riskContribution },
                  ].map((item) => (
                    <div key={item.label} className="prob-row">
                      <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.7)' }}>{item.label}</span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'white' }}>{item.val}pts</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Consistency Score */}
              <div className="card metric-card">
                <div className="card-header">
                  <div className="card-title">Consistency Score</div>
                  <div className="metric-icon success">⚡</div>
                </div>
                <div className="card-value" style={{ color: 'var(--success)', marginBottom: '0.5rem' }}>
                  {d.consistency?.consistencyScore || 0}
                </div>
                <div className="badge badge-success mb-2">{d.consistency?.level} Consistency</div>

                <div className="consistency-metrics">
                  <div className="c-metric">
                    <div className="c-metric-label">Task Completion</div>
                    <div className="progress-bar" style={{ height: 6 }}>
                      <div className="progress-fill" style={{ width: `${d.consistency?.taskCompletionRatio || 0}%`, background: 'var(--gradient-success)' }} />
                    </div>
                    <div className="c-metric-value">{d.consistency?.taskCompletionRatio || 0}%</div>
                  </div>
                  <div className="c-metric">
                    <div className="c-metric-label">Login Frequency</div>
                    <div className="progress-bar" style={{ height: 6 }}>
                      <div className="progress-fill" style={{ width: `${d.consistency?.loginFrequencyScore || 0}%`, background: 'var(--gradient-accent)' }} />
                    </div>
                    <div className="c-metric-value">{d.consistency?.loginDaysInWeek || 0}/7 days</div>
                  </div>
                </div>

                <div className="text-xs text-muted mt-2" style={{ lineHeight: 1.5 }}>
                  {d.consistency?.tasksCompleted} of {d.consistency?.totalTasks} roadmap tasks completed
                </div>
              </div>
            </div>

            {/* ======= AI RESUME ANALYSIS CARD ======= */}
            <div style={{ marginTop: '1.5rem' }}>
              <AIResumeCard
                analysis={resumeAnalysis}
                onUploadClick={() => window.location.href = '/profile'}
              />
            </div>

            {/* ======= ROW 2: Competition + Role Dependency ======= */}
            <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
              {/* Competition Intensity */}
              <div className="card">
                <div className="card-header">
                  <h4 className="section-title" style={{ marginBottom: 0 }}>Competition Intensity</h4>
                  <span style={{ fontSize: '1.2rem' }}>🏆</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ fontFamily: 'Outfit', fontSize: '3rem', fontWeight: 800, lineHeight: 1, color: 'var(--text-primary)' }}>
                      {d.competition?.competitionLevel || 0}
                    </div>
                    <div className="text-xs text-muted">/ 10 intensity</div>
                  </div>
                  <div>
                    <div className={`badge badge-${d.competition?.competitionLabel === 'Low' ? 'success' : d.competition?.competitionLabel === 'Moderate' ? 'warning' : 'danger'}`}>
                      {d.competition?.competitionLabel}
                    </div>
                    <div className="text-xs text-muted mt-1">{d.competition?.role}</div>
                  </div>
                </div>

                {/* Competition bar */}
                <div className="progress-bar mb-2">
                  <div className="progress-fill" style={{
                    width: `${(d.competition?.competitionLevel / 10) * 100}%`,
                    background: d.competition?.competitionLevel >= 8 ? 'var(--gradient-danger)' : d.competition?.competitionLevel >= 5 ? 'linear-gradient(135deg,#f59e0b,#ef4444)' : 'var(--gradient-success)',
                  }} />
                </div>

                <p className="text-sm text-secondary" style={{ lineHeight: 1.6 }}>
                  {d.competition?.competitionDescription}
                </p>

                <div style={{
                  marginTop: '1rem',
                  padding: '0.75rem',
                  background: d.competition?.isCompetitive ? 'var(--success-glow)' : 'var(--danger-glow)',
                  border: `1px solid ${d.competition?.isCompetitive ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.82rem',
                  color: d.competition?.isCompetitive ? 'var(--success-light)' : 'var(--danger-light)',
                  lineHeight: 1.5,
                }}>
                  {d.competition?.isCompetitive ? '✅' : '⚠️'} {d.competition?.message}
                </div>
              </div>

              {/* Role Dependency */}
              <div className="card">
                <div className="card-header">
                  <h4 className="section-title" style={{ marginBottom: 0 }}>Role Readiness</h4>
                  <span className={`badge badge-${d.roleDependency?.readinessScore >= 75 ? 'success' : d.roleDependency?.readinessScore >= 50 ? 'warning' : 'danger'}`}>
                    {d.roleDependency?.verdict}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1rem' }}>
                  <div>
                    <div className="text-xs text-muted">Match Score</div>
                    <div style={{ fontFamily: 'Outfit', fontSize: '2rem', fontWeight: 800, color: 'var(--primary-light)' }}>
                      {d.roleDependency?.matchPercent || 0}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted">Readiness</div>
                    <div style={{ fontFamily: 'Outfit', fontSize: '2rem', fontWeight: 800, color: 'var(--accent-light)' }}>
                      {d.roleDependency?.readinessScore || 0}%
                    </div>
                  </div>
                </div>

                {d.roleDependency?.missingRequired?.length > 0 && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <div className="text-xs text-muted mb-1">🔴 Missing Critical Skills ({d.roleDependency.missingRequired.length})</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {d.roleDependency.missingRequired.map((s) => (
                        <span key={s} className="badge badge-danger">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {d.roleDependency?.missingOptional?.length > 0 && (
                  <div>
                    <div className="text-xs text-muted mb-1">🟡 Missing Optional Skills ({d.roleDependency.missingOptional.length})</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {d.roleDependency.missingOptional.slice(0, 6).map((s) => (
                        <span key={s} className="badge badge-warning">{s}</span>
                      ))}
                      {d.roleDependency.missingOptional.length > 6 && (
                        <span className="badge badge-primary">+{d.roleDependency.missingOptional.length - 6} more</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ======= ROW 3: Skill Heatmap ======= */}
            <div className="card mt-3">
              <div className="card-header">
                <h4 className="section-title" style={{ marginBottom: 0 }}>Skill Heatmap — {d.roleDependency?.role}</h4>
                <span className="badge badge-accent">{d.roleDependency?.presentRequired?.length + d.roleDependency?.presentOptional?.length} skills matched</span>
              </div>
              <SkillHeatmap roleDependency={d.roleDependency} />
            </div>

            {/* ======= ROW 4: Growth Chart + Roadmap ======= */}
            <div className="dashboard-grid" style={{ gridTemplateColumns: '3fr 2fr', gap: '1.5rem', marginTop: '1.5rem' }}>
              {/* Growth Chart */}
              <div className="card">
                <div className="card-header">
                  <h4 className="section-title" style={{ marginBottom: 0 }}>📈 Growth Trends</h4>
                  <span className="text-xs text-muted">Weekly scores over time</span>
                </div>
                <GrowthChart history={growth} theme={theme} />
              </div>

              {/* Roadmap */}
              <div className="card">
                <div className="card-header">
                  <h4 className="section-title" style={{ marginBottom: 0 }}>🗺️ Roadmap Progress</h4>
                </div>
                <RoadmapSection tasks={tasks} onUpdate={() => {
                  getTasks().then((r) => setTasks(r.data.tasks));
                }} />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
