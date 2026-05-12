// src/pages/ProfilePage.jsx — View and edit user profile 
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProfile, updateProfile, getProfileOptions, getLatestResumeAnalysis } from '../services/api';
import Sidebar from '../components/Sidebar';
import ResumeUploader from '../components/ResumeUploader';
import AIResumeCard from '../components/AIResumeCard';

export default function ProfilePage({ theme, onThemeToggle }) {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [roles, setRoles] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [resumeAnalysis, setResumeAnalysis] = useState(null);

  useEffect(() => {
    Promise.all([getProfile(), getProfileOptions(), getLatestResumeAnalysis().catch(() => ({ data: { analysis: null } }))])
      .then(([pRes, optRes, resumeRes]) => {
        setProfile(pRes.data.profile);
        setFormData({
          skills: pRes.data.profile.skills || [],
          projectCount: pRes.data.profile.projectCount || 0,
          internshipMonths: pRes.data.profile.internshipMonths || 0,
          preferredRole: pRes.data.profile.preferredRole || '',
        });
        setRoles(optRes.data.roles);
        setAllSkills(optRes.data.skills);
        setResumeAnalysis(resumeRes.data.analysis || null);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleSkill = (skill) => {
    setFormData((p) => ({
      ...p,
      skills: p.skills.includes(skill) ? p.skills.filter((s) => s !== skill) : [...p.skills, skill],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(formData);
      setProfile({ ...profile, ...formData });
      updateUser({ profileComplete: true });
      setEditing(false);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save.');
    } finally { setSaving(false); }
  };

  if (loading) return (
    <div className="app-layout">
      <Sidebar theme={theme} onThemeToggle={onThemeToggle} />
      <div className="main-content loading-screen" style={{ minHeight: '80vh' }}>
        <div className="spinner" /><p>Loading profile...</p>
      </div>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar theme={theme} onThemeToggle={onThemeToggle} />
      <main className="main-content">
        <div className="page-header">
          <h1>My Profile</h1>
          <p>Manage your skills and preferences to keep analytics accurate.</p>
        </div>

        {success && <div className="alert alert-success mb-2">✅ {success}</div>}
        {error && <div className="alert alert-error mb-2">⚠️ {error}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem' }}>
          {/* Profile Card */}
          <div className="card" style={{ height: 'fit-content' }}>
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{
                width: 80, height: 80, borderRadius: '50%',
                background: 'var(--gradient-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', fontWeight: 700, color: 'white',
                margin: '0 auto 1rem',
                boxShadow: '0 4px 20px var(--primary-glow)',
              }}>
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <h3 style={{ marginBottom: '0.25rem' }}>{user?.name}</h3>
              <p className="text-sm text-muted">{user?.email}</p>
              <span className="badge badge-primary mt-2">{profile?.preferredRole || 'No role set'}</span>
            </div>

            <div className="divider" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-sm text-muted">Projects</span>
                <span className="text-sm font-bold">{profile?.projectCount || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-sm text-muted">Internship</span>
                <span className="text-sm font-bold">{profile?.internshipMonths || 0} months</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-sm text-muted">Skills</span>
                <span className="text-sm font-bold">{profile?.skills?.length || 0} selected</span>
              </div>
            </div>
          </div>

          {/* Edit Card */}
          <div className="card">
            <div className="card-header">
              <h3>Profile Details</h3>
              {!editing ? (
                <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                  <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : '💾 Save'}
                  </button>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Job Role</label>
              {editing ? (
                <select className="form-select" value={formData.preferredRole} onChange={(e) => setFormData((p) => ({ ...p, preferredRole: e.target.value }))}>
                  <option value="">-- Select role --</option>
                  {roles.map((r) => <option key={r}>{r}</option>)}
                </select>
              ) : (
                <div className="form-input" style={{ cursor: 'default', opacity: 0.8 }}>{profile?.preferredRole || 'Not set'}</div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Projects Built</label>
                {editing ? (
                  <input className="form-input" type="number" min="0" max="50" value={formData.projectCount} onChange={(e) => setFormData((p) => ({ ...p, projectCount: parseInt(e.target.value) || 0 }))} />
                ) : (
                  <div className="form-input" style={{ cursor: 'default', opacity: 0.8 }}>{profile?.projectCount}</div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Internship (months)</label>
                {editing ? (
                  <input className="form-input" type="number" min="0" max="36" value={formData.internshipMonths} onChange={(e) => setFormData((p) => ({ ...p, internshipMonths: parseInt(e.target.value) || 0 }))} />
                ) : (
                  <div className="form-input" style={{ cursor: 'default', opacity: 0.8 }}>{profile?.internshipMonths}</div>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Skills ({editing ? formData.skills?.length : profile?.skills?.length} selected)
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', maxHeight: editing ? '280px' : '200px', overflowY: 'auto', padding: '0.5rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                {(editing ? allSkills : profile?.skills || []).map((skill) => (
                  <div
                    key={skill}
                    className={`skill-tag ${editing ? (formData.skills.includes(skill) ? 'selected' : '') : 'selected'}`}
                    onClick={editing ? () => toggleSkill(skill) : undefined}
                    style={{ cursor: editing ? 'pointer' : 'default' }}
                  >
                    {skill}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ======= AI RESUME ANALYZER ======= */}
        <div style={{ marginTop: '1.5rem' }}>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header" style={{ marginBottom: '1rem' }}>
              <div>
                <h3 style={{ marginBottom: '0.15rem' }}>📄 Resume Upload</h3>
                <p className="text-sm text-muted">Upload your PDF resume and let Google Gemini AI analyze it. Your skills and experience will be auto-detected and synced to your profile.</p>
              </div>
            </div>
            <ResumeUploader
              onAnalysisComplete={(data) => {
                setResumeAnalysis(data.analysis);
                setSuccess('✨ Resume analyzed! Skills and experience auto-synced to your profile.');
                setTimeout(() => setSuccess(''), 5000);
                // Refresh profile data to show updated skills
                getProfile().then((pRes) => {
                  setProfile(pRes.data.profile);
                  setFormData((prev) => ({
                    ...prev,
                    skills: pRes.data.profile.skills || [],
                    projectCount: pRes.data.profile.projectCount || prev.projectCount,
                    internshipMonths: pRes.data.profile.internshipMonths || prev.internshipMonths,
                  }));
                });
              }}
            />
          </div>

          {/* Show AI analysis results below uploader */}
          <AIResumeCard analysis={resumeAnalysis} />
        </div>
      </main>
    </div>
  );
}
