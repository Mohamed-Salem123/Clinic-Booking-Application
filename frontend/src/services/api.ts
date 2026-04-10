import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  // First, try to get token directly from localStorage
  let token = localStorage.getItem('user-token');
  
  // If not found, try from Zustand persisted store
  if (!token) {
    const authStorage = localStorage.getItem('auth-storage');
    
    if (authStorage) {
      try {
        const parsedStorage = JSON.parse(authStorage);
        token = parsedStorage?.state?.token;
      } catch (error) {
        console.error('Error parsing auth storage', error);
      }
    }
  }
  
  // Set Authorization header if token exists
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log("API: Set Authorization header with token");
  }
  
  return config;
});

export default api;
