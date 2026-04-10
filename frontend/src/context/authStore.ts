import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { AuthState, User, LoginCredentials, PatientRegistration, ClinicRegistration } from '../types';
import * as authService from '../services/auth';

// Define auth store
interface AuthStore extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  registerPatient: (data: PatientRegistration) => Promise<void>;
  registerClinic: (data: ClinicRegistration) => Promise<void>;
  logout: () => void;
  checkAuthState: () => Promise<void>;
  updateUserProfile: (data: Partial<User>) => void;
}

// Create store with persistence
export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,

        // Login function
        login: async (credentials: LoginCredentials) => {
          set({ isLoading: true });
          try {
            const { user, token } = await authService.login(credentials);
            set({ user, token, isAuthenticated: true, isLoading: false });
          } catch (error) {
            set({ isLoading: false });
            throw error;
          }
        },

        // Register patient function
        registerPatient: async (data: PatientRegistration) => {
          set({ isLoading: true });
          try {
            const { user, token } = await authService.registerPatient(data);
            set({ user, token, isAuthenticated: true, isLoading: false });
          } catch (error) {
            set({ isLoading: false });
            throw error;
          }
        },

        // Register clinic function
        registerClinic: async (data: ClinicRegistration) => {
          set({ isLoading: true });
          try {
            const { user, token } = await authService.registerClinic(data);
            set({ user, token, isAuthenticated: true, isLoading: false });
          } catch (error) {
            set({ isLoading: false });
            throw error;
          }
        },

        // Logout function
        logout: () => {
          set({ user: null, token: null, isAuthenticated: false });
        },

        // Check if user is authenticated
        checkAuthState: async () => {
          const { token, isAuthenticated } = get();
          
          if (!token || isAuthenticated) {
            return;
          }
          
          set({ isLoading: true });
          try {
            const user = await authService.getCurrentUser();
            set({ user, isAuthenticated: true, isLoading: false });
          } catch (error) {
            set({ user: null, token: null, isAuthenticated: false, isLoading: false });
          }
        },
        
        // Update user profile
        updateUserProfile: (userData: Partial<User>) => {
          const currentUser = get().user;
          if (currentUser) {
            set({
              user: { ...currentUser, ...userData }
            });
          }
        },
      }),
      {
        name: 'auth-storage', // name for the storage key
        partialize: (state) => ({ user: state.user, token: state.token }), // only store these fields
      }
    )
  )
);
