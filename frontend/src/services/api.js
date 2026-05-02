import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// Service helpers
export const authService = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

export const patientService = {
  getProfile: () => api.get('/patients/profile'),
  updateProfile: (data) => api.put('/patients/profile', data),
  uploadReport: (formData) => api.post('/patients/reports', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getReports: () => api.get('/patients/reports'),
  addHistory: (data) => api.post('/patients/history', data),
  getAll: () => api.get('/patients'),
  getById: (id) => api.get(`/patients/${id}`),
};

export const doctorService = {
  getProfile: () => api.get('/doctors/profile'),
  updateProfile: (data) => api.put('/doctors/profile', data),
  getAll: (params) => api.get('/doctors', { params }),
  getById: (id) => api.get(`/doctors/${id}`),
  updateAvailability: (data) => api.put('/doctors/availability', data),
  getSpecializations: () => api.get('/doctors/specializations'),
  toggleStatus: (id) => api.put(`/doctors/${id}/status`),
};

export const appointmentService = {
  book: (data) => api.post('/appointments', data),
  getMyAppointments: () => api.get('/appointments/my'),
  getDoctorAppointments: (params) => api.get('/appointments/doctor', { params }),
  getAll: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  updateStatus: (id, data) => api.put(`/appointments/${id}/status`, data),
  cancel: (id) => api.put(`/appointments/${id}/cancel`),
};

export const prescriptionService = {
  add: (data) => api.post('/prescriptions', data),
  getMyPrescriptions: () => api.get('/prescriptions/my'),
  getDoctorPrescriptions: () => api.get('/prescriptions/doctor'),
  getById: (id) => api.get(`/prescriptions/${id}`),
};

export const billingService = {
  getMyBills: () => api.get('/billing/my'),
  processPayment: (id, data) => api.put(`/billing/${id}/pay`, data),
  getAll: (params) => api.get('/billing', { params }),
  getById: (id) => api.get(`/billing/${id}`),
  create: (data) => api.post('/billing', data),
};

export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
};
