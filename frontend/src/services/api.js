// services/api.js
import axios from 'axios';
import { data } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - return data directly, not the full response
api.interceptors.response.use(
  (response) => {
    return response.data; // Return only the data
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error.response?.data || error);
  }
);

// Auth API
export const authAPI = {
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });

      // Handle response structure
      if (!response.access_token) {
        throw new Error('Invalid response from server');
      }

      // Ensure user object exists
      if (!response.user) {
        response.user = {
          email: email,
          role: response.role || 'doctor',
          user_id: response.user_id || response.id || `user_${Date.now()}`,
          username: response.username || email.split('@')[0]
        };
      }

      return response;
    } catch (error) {
      // Try doctor login if auth login fails
      try {
        const doctorResponse = await api.post('/doctors/login', { email, password });

        if (doctorResponse.access_token) {
          // Add user data if missing
          if (!doctorResponse.user) {
            doctorResponse.user = {
              email: email,
              role: 'doctor',
              user_id: doctorResponse.user_id || doctorResponse.id || `user_${Date.now()}`,
              username: doctorResponse.doctor_name || email.split('@')[0]
            };
          }
          return doctorResponse;
        }
      } catch (doctorError) {
        // If both fail, throw the original error
        throw error || doctorError;
      }
      throw error;
    }
  },

  logout: async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await api.post('/auth/logout', { token });
      } catch (error) {
        // Ignore logout errors
        console.log('Logout API error:', error.message);
      }
    }
  }
};

// Doctor API
export const doctorAPI = {
  // Profile
  getProfile: () => api.get('/doctors/me'),
  updateProfile: (data) => api.put('/doctors/me', data),
  changePassword: (data) => api.post('/doctors/change-password', data),
  getAllDoctors: () => api.get('/doctors/'),
  
  // Patient Management
  getPatientById: async (patientId) => {
    try {
      const response = await api.get(`/reports/patient/${patientId}`);
      return response;
    } catch (error) {
      if (error.status === 404 || error.detail?.includes('not found')) {
        return null; // Patient not found
      }
      throw error;
    }
  },
  
  getPatients: async () => {
    try {
      const response = await api.get('/patients/patients');
      return response;
    } catch (error) {
      console.error('Error fetching patients:', error);
      return { patients: [] };
    }
  },
  
  createPatient: (data) => api.post('/patients/newPatient', data),
  
  // Report Generation
  previewReport: async (formData) => {
    try {
      const response = await api.post('/reports/preview', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error) {
      console.error('Preview report error:', error);
      throw error;
    }
  },
  
  saveReport: async (formData) => {
    try {
      const response = await api.post('/reports/save', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error) {
      console.error('Save report error:', error);
      throw error;
    }
  },
  
  getReport: async (reportId) => {
    try {
      const response = await api.get(`/reports/${reportId}`);
      return response;
    } catch (error) {
      console.error('Get report error:', error);
      throw error;
    }
  },
  
  getMyReports: async () => {
    try {
      const response = await api.get('/reports/');
      return response;
    } catch (error) {
      console.error('Get my reports error:', error);
      return { reports: [] };
    }
  },
  
  deleteReport: async (reportId) => {
    try {
      const response = await api.delete(`/reports/${reportId}`);
      return response;
    } catch (error) {
      console.error('Delete report error:', error);
      throw error;
    }
  },
  
  // Debug endpoints (for development)
  testPatient: async (patientId) => {
    try {
      const response = await api.get(`/reports/test-patient/${patientId}`);
      return response;
    } catch (error) {
      console.error('Test patient error:', error);
      return null;
    }
  },
  
  debugPatients: async () => {
    try {
      const response = await api.get('/reports/debug/patients');
      return response;
    } catch (error) {
      console.error('Debug patients error:', error);
      return { patients: [] };
    }
  }
};

// Admin API
export const adminAPI = {
  // Doctor Management
  getAllDoctors: () => api.get('/doctors/admin/all'),
  getAllReports: () => api.get('/reports/admin/all'),
  createDoctor: (data) => api.post('/doctors/admin/', data),
  getDoctor: (id) => api.get(`/doctors/${id}`),
  updateDoctor: (id, data) => api.put(`/doctors/admin/${id}`, data),
  deleteDoctor: (id) => api.delete(`/doctors/admin/${id}`),
  updateDoctorStatus: (id, isActive) => 
    api.put(`/doctors/admin/${id}/status`, { is_active: isActive }),
  
  // Admin users
  getAllAdmins: () => api.get('/admin/admins'),
};

export const patientAPI = {
  getAllPatient: () => api.get('/patient/patients'),
  getPatientByID: (id) => api.get(`/patient/patientInfo/${id}`),
  getPatientByMobile: (id) => api.get(`/patient/patientInfoByMobile/${id}`),
  getPatientQr: (id) => api.get(`/patient/qr/${id}`),
  createNewPatient: (data) => api.post('/patient/newPatient', data),
};

export default api;