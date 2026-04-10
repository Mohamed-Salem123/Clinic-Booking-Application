import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Doctor, SearchParams, DoctorDetails } from '../types';
import * as doctorsService from '../services/doctors';

interface DoctorState {
  doctors: Doctor[];
  selectedDoctor: DoctorDetails | null;
  isLoading: boolean;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  searchParams: SearchParams;
}

interface DoctorStore extends DoctorState {
  searchDoctors: (params: SearchParams) => Promise<void>;
  getDoctorDetails: (id: string) => Promise<void>;
  clearSelectedDoctor: () => void;
  setSearchParams: (params: SearchParams) => void;
}

export const useDoctorStore = create<DoctorStore>()(
  devtools((set) => ({
    doctors: [],
    selectedDoctor: null,
    isLoading: false,
    pagination: {
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
    },
    searchParams: {},

    // Search doctors with filters
    searchDoctors: async (params: SearchParams) => {
      set({ isLoading: true });
      try {
        const data = await doctorsService.getDoctors(params);
        set({
          doctors: data.doctors,
          pagination: data.pagination,
          searchParams: params,
          isLoading: false,
        });
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    // Get doctor details by ID
    getDoctorDetails: async (id: string) => {
      set({ isLoading: true });
      try {
        const doctor = await doctorsService.getDoctorById(id);
        set({ selectedDoctor: doctor, isLoading: false });
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    // Clear selected doctor
    clearSelectedDoctor: () => {
      set({ selectedDoctor: null });
    },

    // Update search parameters
    setSearchParams: (params: SearchParams) => {
      set({ searchParams: params });
    },
  }))
);
