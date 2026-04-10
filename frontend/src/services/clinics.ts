import api from './api';
import { Availability } from '../types';

// Clinics service functions
export const getClinicProfile = async () => {
  const response = await api.get('/clinics/profile');
  return response.data;
};

export const updateClinicProfile = async (profileData: {
  name: string;
  city: string;
  address: string;
  phone: string;
}) => {
  const response = await api.put('/clinics/profile', profileData);
  return response.data;
};

export const addDoctorAvailability = async (
  doctorId: string,
  availabilityData: {
    date: string;
    startTime: string;
    endTime: string;
  }
): Promise<Availability> => {
  const response = await api.post(`/clinics/doctors/${doctorId}/availability`, availabilityData);
  return response.data;
};

export const updateAvailability = async (
  id: string,
  availabilityData: {
    date: string;
    startTime: string;
    endTime: string;
  }
): Promise<Availability> => {
  const response = await api.put(`/clinics/availability/${id}`, availabilityData);
  return response.data;
};

export const deleteAvailability = async (id: string): Promise<{ message: string }> => {
  const response = await api.delete(`/clinics/availability/${id}`);
  return response.data;
};
