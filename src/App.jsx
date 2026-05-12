// src/App.jsx — Root component with routing and theme management
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import ProfileSetup from './pages/ProfileSetup';
import Dashboard from './pages/Dashboard';
import ProfilePage from './pages/ProfilePage';
import GrowthPage from './pages/GrowthPage';
import RoadmapPage from './pages/RoadmapPage';

// ─── Protected Route ─────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Loading PIRAP...</p>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
};

// ─── Public Route (redirect if logged in) ────────────────────
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="loading-screen">
      <div className="spinner" />
    </div>
  );
  return !user ? children : <Navigate to="/dashboard" replace />;
};

// ─── App Inner ────────────────────────────────────────────────
function AppInner() {
  const [theme, setTheme] = useState(() => localStorage.getItem('pirap_theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pirap_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const dashProps = { theme, onThemeToggle: toggleTheme };

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Protected Routes */}
      <Route path="/setup" element={<ProtectedRoute><ProfileSetup /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard {...dashProps} /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage {...dashProps} /></ProtectedRoute>} />
      <Route path="/growth" element={<ProtectedRoute><GrowthPage {...dashProps} /></ProtectedRoute>} />
      <Route path="/roadmap" element={<ProtectedRoute><RoadmapPage {...dashProps} /></ProtectedRoute>} />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </BrowserRouter>
  );
}
