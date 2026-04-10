import { Booking } from '../types';
import api from './api';

interface CreateBookingParams {
  doctorId: string;
  availabilityId: string;
  notes?: string;
}

class BookingService {
  async getMyBookings(): Promise<Booking[]> {
    const response = await api.get('/api/bookings');
    return response.data;
  }

  async createBooking(params: CreateBookingParams): Promise<Booking> {
    const response = await api.post('/api/bookings', params);
    return response.data;
  }

  async cancelBooking(bookingId: string): Promise<Booking> {
    const response = await api.delete(`/api/bookings/${bookingId}`);
    return response.data;
  }

  async getBookingById(bookingId: string): Promise<Booking> {
    const response = await api.get(`/api/bookings/${bookingId}`);
    return response.data;
  }
}

export const bookingService = new BookingService();
