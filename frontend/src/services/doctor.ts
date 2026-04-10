import { Doctor, DoctorDetails, SearchParams } from '../types';
import api from './api';

interface DoctorSearchResponse {
  data: Doctor[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class DoctorService {
  async searchDoctors(params: SearchParams): Promise<DoctorSearchResponse> {
    try {
      const response = await api.get('/api/doctors', { params });
      return response.data;
    } catch (error) {
      console.error('❌ DoctorService: Error in searchDoctors:', error);
      throw error;
    }
  }

  async getDoctorById(id: string): Promise<DoctorDetails> {
    const response = await api.get(`/api/doctors/${id}`);
    return response.data;
  }

  async getTopRatedDoctors(limit: number = 4): Promise<Doctor[]> {
    const response = await api.get('/api/doctors/top-rated', { params: { limit } });
    return response.data;
  }

  async getAvailableDoctorsByDate(date: string): Promise<Doctor[]> {
    const response = await api.get('/api/doctors/available', { params: { date } });
    return response.data;
  }
}

export const doctorService = new DoctorService();
