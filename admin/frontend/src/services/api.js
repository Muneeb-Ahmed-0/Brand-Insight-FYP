import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Simple token storage
let authToken = null;

export const setAuthToken = (token) => {
  authToken = token;
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// Auth API
export const authAPI = {
  login: async (username, password) => {
    try {
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);
      
      const response = await api.post('/auth/login', formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });
      setAuthToken(response.data.access_token);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Login failed');
    }
  },
  
  // Remove verifyToken - we don't have this endpoint in our simple backend
};

// Users API
export const usersAPI = {
  getUsers: (params) => 
    api.get('/users/', { params }).then(res => res.data),
  
  getUser: (id) => 
    api.get(`/users/${id}`).then(res => res.data),
  
  createUser: (userData) => 
    api.post('/users/', userData).then(res => res.data),
  
  updateUser: (id, userData) => 
    api.put(`/users/${id}`, userData).then(res => res.data),
  
  deleteUser: (id) => 
    api.delete(`/users/${id}`).then(res => res.data),
};

export default api;