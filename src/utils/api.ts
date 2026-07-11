import axios from 'axios';

const api = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.detail || error.message || 'An unexpected error occurred';
    console.error('API Error:', message);
    return Promise.reject(error);
  }
);

/** Predict consultation duration for given patient data */
export const predictDuration = (data) => api.post('/api/predict', data);

/** Add a new patient to the queue */
export const addPatient = (data) => api.post('/api/patient', data);

/** Get the current queue */
export const getQueue = () => api.get('/api/queue');

/** Optimize the queue using AI priority scoring */
export const optimizeQueue = () => api.post('/api/optimize');

/** Get analytics data */
export const getAnalytics = () => api.get('/api/analytics');

/** Add an emergency patient */
export const addEmergency = (data) => api.post('/api/emergency', data);

/** Handle a late-arriving patient */
export const handleLateArrival = (patientId) =>
  api.post(`/api/late-arrival/${patientId}`);

/** Get dashboard summary */
export const getDashboard = () => api.get('/api/dashboard');

/** Get all doctors and their queues */
export const getDoctors = () => api.get('/api/doctors');

/** Get a specific doctor's detail with queue */
export const getDoctorById = (id) => api.get(`/api/doctors/${id}`);

/** Mark the current patient as complete for a doctor */
export const completePatient = (id) => api.post(`/api/complete/${id}`);

/** Reset the entire queue */
export const resetQueue = () => api.post('/api/reset');

export default api;
