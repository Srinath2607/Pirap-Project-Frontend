// src/context/AuthContext.jsx — Global auth state management
import { createContext, useContext, useState, useEffect } from 'react';
import { fetchMe } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount — try to restore session from localStorage
  useEffect(() => {
    const token = localStorage.getItem('pirap_token');
    const storedUser = localStorage.getItem('pirap_user');

    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
        // Validate token with backend in background
        fetchMe()
          .then((res) => setUser(res.data.user))
          .catch(() => logout())
          .finally(() => setLoading(false));
      } catch {
        logout();
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('pirap_token', token);
    localStorage.setItem('pirap_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('pirap_token');
    localStorage.removeItem('pirap_user');
    setUser(null);
  };

  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    localStorage.setItem('pirap_user', JSON.stringify(newUser));
    setUser(newUser);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
