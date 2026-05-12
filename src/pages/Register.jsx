// src/pages/Register.jsx — Registration page (same split layout as Login)
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerUser } from '../services/api';
import './Auth.css';

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const validate = () => {
    if (!formData.name || !formData.email || !formData.password || !formData.confirm)
      return 'All fields are required.';
    if (formData.name.length < 2) return 'Name must be at least 2 characters.';
    if (formData.password.length < 6) return 'Password must be at least 6 characters.';
    if (formData.password !== formData.confirm) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }
    setLoading(true);
    try {
      const res = await registerUser({ name: formData.name, email: formData.email, password: formData.password });
      const { token, user } = res.data;
      login(token, user);
      navigate('/setup');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left Hero */}
      <div className="auth-hero">
        <div className="auth-logo">
          <div className="auth-logo-icon">📊</div>
          <span className="auth-logo-text">PIRAP</span>
        </div>
        <div className="auth-hero-content">
          <h1 className="auth-hero-title">
            Your{' '}
            <span style={{ background: 'var(--gradient-accent)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Smart Career
            </span>{' '}
            Starts Here
          </h1>
          <p className="auth-hero-subtitle">
            Join thousands of students who track their placement readiness with 
            data-driven insights and actionable recommendations.
          </p>

          <div className="auth-features">
            {[
              { icon: '🔐', label: 'Secure account with bcrypt hashing' },
              { icon: '🎯', label: '6 powerful analytical engines' },
              { icon: '📊', label: 'Visual growth trend charts' },
              { icon: '🗺️', label: 'Custom placement roadmap' },
            ].map((f, i) => (
              <div className="auth-feature-item" key={i}>
                <div className="auth-feature-icon">{f.icon}</div>
                {f.label}
              </div>
            ))}
          </div>

          <div className="auth-stats">
            {[
              { value: '100', label: 'Score Points' },
              { value: '8', label: 'Dashboard Cards' },
              { value: 'Free', label: 'Always' },
            ].map((s, i) => (
              <div className="auth-stat-card" key={i}>
                <div className="auth-stat-value">{s.value}</div>
                <div className="auth-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form */}
      <div className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h2>Create Your Account ✨</h2>
            <p>
              Already registered?{' '}
              <span onClick={() => navigate('/login')}>Sign in here</span>
            </p>
          </div>

          {error && <div className="alert alert-error mb-2">⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" type="text" name="name" placeholder="John Doe" value={formData.name} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" name="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" name="password" placeholder="Min 6 characters" value={formData.password} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className="form-input" type="password" name="confirm" placeholder="Repeat password" value={formData.confirm} onChange={handleChange} />
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg mt-2" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                  Creating Account...
                </>
              ) : (
                '🚀 Create Account'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
