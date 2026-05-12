// src/pages/Login.jsx — Modern split-layout login page
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';
import './Auth.css';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const res = await loginUser(formData);
      const { token, user } = res.data;
      login(token, user);
      // Route based on profile completion
      navigate(user.profileComplete ? '/dashboard' : '/setup');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left Hero Panel */}
      <div className="auth-hero">
        <div className="auth-logo">
          <div className="auth-logo-icon">📊</div>
          <span className="auth-logo-text">PIRAP</span>
        </div>
        <div className="auth-hero-content">
          <h1 className="auth-hero-title">
            Track Your Path to{' '}
            <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Placement
            </span>
          </h1>
          <p className="auth-hero-subtitle">
            AI-free, data-driven analytics to evaluate your resume, track consistency, 
            measure risk, and forecast your placement probability.
          </p>

          <div className="auth-features">
            {[
              { icon: '🎯', label: 'Resume strength scoring' },
              { icon: '⚡', label: 'Real-time risk analysis' },
              { icon: '📈', label: 'Growth trend tracking' },
              { icon: '🏆', label: 'Placement probability forecast' },
            ].map((f, i) => (
              <div className="auth-feature-item" key={i}>
                <div className="auth-feature-icon">{f.icon}</div>
                {f.label}
              </div>
            ))}
          </div>

          <div className="auth-stats">
            {[
              { value: '6', label: 'Analytics Engines' },
              { value: '12+', label: 'Job Roles' },
              { value: '100%', label: 'Rule-Based' },
            ].map((s, i) => (
              <div className="auth-stat-card" key={i}>
                <div className="auth-stat-value">{s.value}</div>
                <div className="auth-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h2>Welcome Back 👋</h2>
            <p>
              Don't have an account?{' '}
              <span onClick={() => navigate('/register')}>Create one free</span>
            </p>
          </div>

          {error && <div className="alert alert-error mb-2">⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                className="form-input"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg mt-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                  Signing In...
                </>
              ) : (
                '🚀 Sign In'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
