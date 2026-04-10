import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, UserRole, AuthState, LoginCredentials } from '../types';
import { login, registerPatient, registerClinic } from '../services/auth';

interface AuthStore extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  register: (data: any) => Promise<void>;
  registerPatient: (data: any) => Promise<void>;
  registerClinic: (data: any) => Promise<void>;
  updateUserProfile: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      
      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true });
        try {
          console.log("Auth store: Attempting login with", credentials.email);
          const result = await login(credentials);
          console.log("Auth store: Login response received", result);
          
          if (!result || !result.token || !result.user) {
            console.error("Auth store: Invalid login response", result);
            throw new Error("Invalid login response from server");
          }
          
          const { user, token } = result;
          
          console.log("Auth store: Setting authenticated state with user", user);
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            isLoading: false 
          });
          
          // Verify the state was actually set
          console.log("Auth store: State after login", get());
        } catch (error) {
          console.error("Auth store: Login error", error);
          set({ isLoading: false });
          throw error;
        }
      },
      
      logout: () => {
        // No logout function needed from service, just clear local state
        set({ 
          user: null, 
          token: null, 
          isAuthenticated: false 
        });
      },
      
      register: async (data: any) => {
        set({ isLoading: true });
        try {
          console.log("Auth store: Attempting registration with role", data.role);
          
          let result;
          if (data.role === UserRole.PATIENT) {
            console.log("Auth store: Registering as patient");
            result = await registerPatient(data);
          } else {
            console.log("Auth store: Registering as clinic");
            result = await registerClinic(data);
          }
          
          console.log("Auth store: Registration response", result);
          
          if (!result || !result.token || !result.user) {
            console.error("Auth store: Invalid registration response", result);
            throw new Error("Invalid registration response from server");
          }
          
          const { user, token } = result;
          
          console.log("Auth store: Setting authenticated state after registration", { user, token });
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            isLoading: false 
          });
          
          // Verify the state was actually set
          console.log("Auth store: State after registration", get());
        } catch (error) {
          console.error("Auth store: Registration error", error);
          set({ isLoading: false });
          throw error;
        }
      },
      
      registerPatient: async (data: any) => {
        set({ isLoading: true });
        try {
          const result = await registerPatient(data);
          const { user, token } = result;
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            isLoading: false 
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
      
      registerClinic: async (data: any) => {
        set({ isLoading: true });
        try {
          const result = await registerClinic(data);
          const { user, token } = result;
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            isLoading: false 
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
      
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
      name: 'auth-storage',
      // Store user, token and authentication state in localStorage
      partialize: (state) => ({ 
        user: state.user,
        token: state.token,
        isAuthenticated: !!state.token
      }),
      // Add onRehydrateStorage to log when store is rehydrated from localStorage
      onRehydrateStorage: () => (state) => {
        console.log("Auth store: Rehydrated from localStorage", state);
        // If we have a token but isAuthenticated is false, fix it
        if (state?.token && !state.isAuthenticated) {
          console.log("Auth store: Fixing authentication state");
          state.isAuthenticated = true;
        }
      }
    }
  )
);
