import api from './api';
import { LoginCredentials, PatientRegistration, ClinicRegistration, User } from '../types';

// Simplified auth service with direct API calls
export const authService = {
  // Login function
  login: async (credentials: LoginCredentials): Promise<{ user: User; token: string }> => {
    try {
      console.log('AuthService: Attempting login with', credentials.email);
      const response = await api.post('/api/auth/login', credentials);
      console.log('AuthService: Login response', response.data);
      return response.data;
    } catch (error) {
      console.error('AuthService: Login error', error);
      throw error;
    }
  },

  // Register patient
  registerPatient: async (data: PatientRegistration): Promise<{ user: User; token: string }> => {
    try {
      console.log('AuthService: Attempting patient registration');
      const response = await api.post('/api/auth/register/patient', data);
      console.log('AuthService: Patient registration response', response.data);
      return response.data;
    } catch (error) {
      console.error('AuthService: Patient registration error', error);
      throw error;
    }
  },

  // Register clinic
  registerClinic: async (data: ClinicRegistration): Promise<{ user: User; token: string }> => {
    try {
      console.log('AuthService: Attempting clinic registration');
      const response = await api.post('/api/auth/register/clinic', data);
      console.log('AuthService: Clinic registration response', response.data);
      return response.data;
    } catch (error) {
      console.error('AuthService: Clinic registration error', error);
      throw error;
    }
  },

  // Get current user
  getCurrentUser: async (): Promise<User> => {
    try {
      const response = await api.get('/api/auth/me');
      return response.data;
    } catch (error) {
      console.error('AuthService: Get current user error', error);
      throw error;
    }
  }
};

// Legacy exports for backward compatibility
export const login = authService.login;
export const registerPatient = authService.registerPatient;
export const registerClinic = authService.registerClinic;
export const getCurrentUser = authService.getCurrentUser;
