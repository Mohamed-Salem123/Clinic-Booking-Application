import api from './api';
import { Booking } from '../types';

// Booking service functions
export const getBookings = async (): Promise<Booking[]> => {
  const response = await api.get('/bookings');
  return response.data;
};

export const getBookingById = async (id: string): Promise<Booking> => {
  const response = await api.get(`/bookings/${id}`);
  return response.data;
};

export const createBooking = async (bookingData: {
  doctorId: string;
  availabilityId: string;
  notes?: string;
}): Promise<Booking> => {
  const response = await api.post('/bookings', bookingData);
  return response.data;
};

export const updateBooking = async (
  id: string,
  updateData: {
    status?: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
    notes?: string;
  }
): Promise<Booking> => {
  const response = await api.put(`/bookings/${id}`, updateData);
  return response.data;
};

export const cancelBooking = async (id: string): Promise<{ message: string }> => {
  const response = await api.delete(`/bookings/${id}`);
  return response.data;
};
