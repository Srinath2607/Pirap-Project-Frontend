// src/services/api.js — Axios API wrapper with JWT auto-attach
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pirap_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — clear token and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('pirap_token');
      localStorage.removeItem('pirap_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const fetchMe = () => api.get('/auth/me');

// Profile
export const getProfile = () => api.get('/profile');
export const updateProfile = (data) => api.put('/profile', data);
export const getProfileOptions = () => api.get('/profile/options');

// Analytics
export const getDashboard = () => api.get('/analytics/dashboard');
export const getGrowthHistory = () => api.get('/analytics/growth');
export const getResumeHistory = () => api.get('/analytics/resume-history');

// Roadmap
export const getTasks = () => api.get('/roadmap');
export const createTask = (data) => api.post('/roadmap', data);
export const toggleTask = (id) => api.patch(`/roadmap/${id}/toggle`);
export const deleteTask = (id) => api.delete(`/roadmap/${id}`);
export const seedTasks = () => api.post('/roadmap/seed');

// Resume AI Analysis
export const analyzeResume = (formData) =>
  api.post('/resume/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const getLatestResumeAnalysis = () => api.get('/resume/latest');
export const getResumeAnalysisHistory = () => api.get('/resume/history');

export default api;
