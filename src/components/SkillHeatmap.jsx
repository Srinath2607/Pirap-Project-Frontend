// src/components/SkillHeatmap.jsx — Visual skill match heatmap grid
export default function SkillHeatmap({ roleDependency }) {
  if (!roleDependency) return null;

  const { presentRequired = [], missingRequired = [], presentOptional = [], missingOptional = [] } = roleDependency;

  const allSkills = [
    ...presentRequired.map((s) => ({ skill: s, status: 'required-present' })),
    ...missingRequired.map((s) => ({ skill: s, status: 'required-missing' })),
    ...presentOptional.map((s) => ({ skill: s, status: 'optional-present' })),
    ...missingOptional.map((s) => ({ skill: s, status: 'optional-missing' })),
  ];

  const statusStyles = {
    'required-present': { bg: 'rgba(16,185,129,0.15)', border: '#10b981', color: '#10b981', label: '✓' },
    'required-missing': { bg: 'rgba(239,68,68,0.15)', border: '#ef4444', color: '#ef4444', label: '✗' },
    'optional-present': { bg: 'rgba(99,102,241,0.12)', border: '#6366f1', color: '#818cf8', label: '✓' },
    'optional-missing': { bg: 'rgba(100,116,139,0.1)', border: 'rgba(100,116,139,0.3)', color: '#64748b', label: '○' },
  };

  return (
    <div>
      {/* Legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        {[
          { label: 'Required ✓', color: '#10b981' },
          { label: 'Required ✗', color: '#ef4444' },
          { label: 'Optional ✓', color: '#818cf8' },
          { label: 'Optional ○', color: '#64748b' },
        ].map((l) => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: l.color }} />
            {l.label}
          </div>
        ))}
      </div>

      {/* Skill Grid */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {allSkills.map(({ skill, status }) => {
          const s = statusStyles[status];
          return (
            <div
              key={skill}
              title={`${status.replace('-', ' ')}`}
              style={{
                padding: '0.3rem 0.7rem',
                borderRadius: '999px',
                background: s.bg,
                border: `1px solid ${s.border}`,
                color: s.color,
                fontSize: '0.78rem',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                transition: 'transform 0.15s',
                cursor: 'default',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <span style={{ fontSize: '0.7rem' }}>{s.label}</span>
              {skill}
            </div>
          );
        })}
      </div>

      {allSkills.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🎯</div>
          <p>No role data available. Complete your profile setup.</p>
        </div>
      )}
    </div>
  );
}
