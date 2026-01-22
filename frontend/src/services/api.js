import axios from 'axios';
import { settings } from '../config/settings';

const api = axios.create({
  baseURL: settings.API_BASE_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Candidate API
export const candidateApi = {
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/candidates/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  updateProfile: (data) => api.put('/candidates/profile', data),
  getProfile: () => api.get('/candidates/profile'),
};

// Company API
export const companyApi = {
  getAllCompanies: () => api.get('/companies'),
  searchCandidates: (params) => api.get('/companies/candidates', { params }),
};

// Resume API
export const resumeApi = {
  getPreviewUrl: (candidateId) => `${settings.API_BASE_URL}/resumes/${candidateId}/preview`,
  getDownloadUrl: (candidateId) => `${settings.API_BASE_URL}/resumes/${candidateId}/download`,
};

// Batch Upload API
export const batchApi = {
  verifyPassword: (password) => api.post('/batch/verify-password', { password }),
  uploadResumes: (files, positionType, password) => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('resumes', file);
    });
    formData.append('positionType', positionType);
    formData.append('password', password);
    return api.post('/batch/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;
