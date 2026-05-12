// src/components/Sidebar.jsx — Fixed sidebar with navigation and theme toggle
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const NAV_ITEMS = [
  { icon: '📊', label: 'Dashboard', path: '/dashboard' },
  { icon: '👤', label: 'My Profile', path: '/profile' },
  { icon: '🗺️', label: 'Roadmap', path: '/roadmap' },
  { icon: '📈', label: 'Growth Trends', path: '/growth' },
];

export default function Sidebar({ theme, onThemeToggle }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const handleNav = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <>
      {/* Mobile toggle button */}
      <button className="sidebar-mobile-toggle" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle sidebar">
        {isOpen ? '✕' : '☰'}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div className="sidebar-overlay open" onClick={() => setIsOpen(false)} />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-logo-icon">📊</div>
          <div>
            <div className="sidebar-brand-name">PIRAP</div>
            <div className="sidebar-brand-sub">Analytics Platform</div>
          </div>
        </div>

        {/* User Info */}
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-name">{user?.name || 'User'}</div>
          <div className="sidebar-user-email">{user?.email || ''}</div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Main</div>
          {NAV_ITEMS.map((item) => (
            <div
              key={item.path}
              className={`sidebar-nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => handleNav(item.path)}
            >
              <span className="sidebar-nav-icon">{item.icon}</span>
              {item.label}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          {/* Theme Toggle */}
          <div className="sidebar-theme-toggle" onClick={onThemeToggle}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {theme === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'}
            </span>
            <div className={`theme-toggle-track ${theme === 'light' ? 'on' : ''}`}>
              <div className="theme-toggle-thumb" />
            </div>
          </div>

          {/* Logout */}
          <div className="sidebar-nav-item" onClick={handleLogout}>
            <span className="sidebar-nav-icon">🚪</span>
            Logout
          </div>
        </div>
      </aside>
    </>
  );
}
