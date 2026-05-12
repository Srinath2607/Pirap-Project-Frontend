// src/pages/ProfileSetup.jsx — 3-step profile wizard with progress bar
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProfileOptions, updateProfile, seedTasks } from '../services/api';
import './ProfileSetup.css';

const STEPS = ['Basic Info', 'Skills & Role', 'Experience'];

export default function ProfileSetup() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [error, setError] = useState('');
  const [roles, setRoles] = useState([]);
  const [allSkills, setAllSkills] = useState([]);

  const [formData, setFormData] = useState({
    preferredRole: '',
    skills: [],
    projectCount: 0,
    internshipMonths: 0,
  });

  useEffect(() => {
    getProfileOptions()
      .then((res) => {
        setRoles(res.data.roles);
        setAllSkills(res.data.skills);
      })
      .catch(() => setError('Failed to load options. Please refresh.'))
      .finally(() => setOptionsLoading(false));
  }, []);

  const toggleSkill = (skill) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const validateStep = () => {
    if (currentStep === 1 && !formData.preferredRole) {
      setError('Please select a preferred job role.');
      return false;
    }
    if (currentStep === 1 && formData.skills.length === 0) {
      setError('Please select at least one skill.');
      return false;
    }
    setError('');
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setCurrentStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const handleBack = () => {
    setCurrentStep((s) => Math.max(s - 1, 0));
    setError('');
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await updateProfile(formData);
      // Seed default roadmap tasks
      try { await seedTasks(); } catch {}
      updateUser({ profileComplete: true });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  if (optionsLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading setup options...</p>
      </div>
    );
  }

  return (
    <div className="setup-page">
      {/* Header */}
      <div className="setup-header">
        <div className="auth-logo">
          <div className="auth-logo-icon">📊</div>
          <span className="auth-logo-text">PIRAP</span>
        </div>
        <p className="text-muted text-sm">Profile Setup — Step {currentStep + 1} of {STEPS.length}</p>
      </div>

      <div className="setup-container">
        {/* Progress */}
        <div className="setup-progress">
          {STEPS.map((step, i) => (
            <div key={step} className={`setup-step ${i <= currentStep ? 'active' : ''} ${i < currentStep ? 'done' : ''}`}>
              <div className="step-circle">{i < currentStep ? '✓' : i + 1}</div>
              <span className="step-label">{step}</span>
              {i < STEPS.length - 1 && <div className="step-line" />}
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="setup-card card">
          {error && <div className="alert alert-error mb-2">⚠️ {error}</div>}

          {/* Step 0: Welcome */}
          {currentStep === 0 && (
            <div className="animate-fade">
              <div className="setup-welcome">
                <div className="setup-welcome-icon">👋</div>
                <h2>Welcome, {user?.name || 'Student'}!</h2>
                <p>Let's set up your profile so PIRAP can analyze your placement readiness. This takes about 2 minutes.</p>
              </div>
              <div className="setup-checklist">
                {[
                  { icon: '🎯', title: 'Choose your target role', desc: "We'll match your skills against role requirements" },
                  { icon: '💡', title: 'Select your skills', desc: "Check all technologies you're comfortable with" },
                  { icon: '📁', title: 'Share your experience', desc: 'Projects and internships boost your score' },
                ].map((item, i) => (
                  <div className="checklist-item" key={i}>
                    <div className="checklist-icon">{item.icon}</div>
                    <div>
                      <strong>{item.title}</strong>
                      <p className="text-sm text-muted">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 1: Skills & Role */}
          {currentStep === 1 && (
            <div className="animate-fade">
              <h3 className="mb-2">Select Your Target Role & Skills</h3>

              <div className="form-group">
                <label className="form-label">Preferred Job Role *</label>
                <select
                  className="form-select"
                  value={formData.preferredRole}
                  onChange={(e) => setFormData((p) => ({ ...p, preferredRole: e.target.value }))}
                >
                  <option value="">-- Select a role --</option>
                  {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Skills You Have ({formData.skills.length} selected)
                </label>
                <div className="skills-grid">
                  {allSkills.map((skill) => (
                    <div
                      key={skill}
                      className={`skill-tag ${formData.skills.includes(skill) ? 'selected' : ''}`}
                      onClick={() => toggleSkill(skill)}
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Experience */}
          {currentStep === 2 && (
            <div className="animate-fade">
              <h3 className="mb-2">Your Experience</h3>

              <div className="form-group">
                <label className="form-label">Number of Projects Built</label>
                <div className="counter-input">
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => setFormData((p) => ({ ...p, projectCount: Math.max(0, p.projectCount - 1) }))}>−</button>
                  <span className="counter-value">{formData.projectCount}</span>
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => setFormData((p) => ({ ...p, projectCount: Math.min(20, p.projectCount + 1) }))}>+</button>
                </div>
                <p className="text-xs text-muted mt-1">Include personal, academic, and open-source projects</p>
              </div>

              <div className="form-group">
                <label className="form-label">Internship Experience (months)</label>
                <div className="counter-input">
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => setFormData((p) => ({ ...p, internshipMonths: Math.max(0, p.internshipMonths - 1) }))}>−</button>
                  <span className="counter-value">{formData.internshipMonths}</span>
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => setFormData((p) => ({ ...p, internshipMonths: Math.min(36, p.internshipMonths + 1) }))}>+</button>
                </div>
                <p className="text-xs text-muted mt-1">Include virtual and in-person internships</p>
              </div>

              {/* Score preview */}
              <div className="setup-preview">
                <div className="preview-title">📊 Your profile will unlock:</div>
                <div className="preview-chips">
                  {['Resume Score', 'Risk Analysis', 'Placement Forecast', 'Growth Chart', 'Roadmap', 'Competition Map'].map((c) => (
                    <span className="badge badge-primary" key={c}>{c}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="setup-actions">
            {currentStep > 0 && (
              <button className="btn btn-outline" onClick={handleBack}>← Back</button>
            )}
            {currentStep < STEPS.length - 1 ? (
              <button className="btn btn-primary" onClick={handleNext} style={{ marginLeft: 'auto' }}>
                Next Step →
              </button>
            ) : (
              <button className="btn btn-primary" onClick={handleSubmit} disabled={loading} style={{ marginLeft: 'auto' }}>
                {loading ? (
                  <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Saving...</>
                ) : '🚀 Launch Dashboard'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
