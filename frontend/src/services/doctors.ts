import api from './api';
import { Doctor, SearchParams, DoctorDetails, Pagination } from '../types';

// Doctor service functions
export const getDoctors = async (params: SearchParams): Promise<{ doctors: Doctor[]; pagination: Pagination }> => {
  const response = await api.get('/doctors', { params });
  return response.data;
};

export const getDoctorById = async (id: string): Promise<DoctorDetails> => {
  const response = await api.get(`/doctors/${id}`);
  return response.data;
};

export const getDoctorAvailability = async (
  id: string, 
  startDate?: string, 
  endDate?: string
) => {
  const params = { ...(startDate && { startDate }), ...(endDate && { endDate }) };
  const response = await api.get(`/doctors/${id}/availability`, { params });
  return response.data;
};

// Clinic-specific doctor management functions
export const getClinicDoctors = async () => {
  const response = await api.get('/clinics/doctors');
  return response.data;
};

export const addDoctor = async (doctorData: Omit<Doctor, 'id' | 'clinicId'>) => {
  const response = await api.post('/doctors', doctorData);
  return response.data;
};

export const updateDoctor = async (id: string, doctorData: Partial<Doctor>) => {
  const response = await api.put(`/doctors/${id}`, doctorData);
  return response.data;
};

export const deleteDoctor = async (id: string) => {
  const response = await api.delete(`/doctors/${id}`);
  return response.data;
};
