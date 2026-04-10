
import { Doctor, Booking } from '../types';
import api from './api';

class ClinicService {
  async deleteAvailability(availabilityId: string): Promise<void> {
  await api.delete(`/api/clinics/availability/${availabilityId}`);
  }

  async getDoctors(): Promise<Doctor[]> {
  const response = await api.get('/api/clinics/doctors');
    return response.data;
  }


  async getDoctor(id: string): Promise<Doctor> {
  const response = await api.get(`/api/clinics/doctors/${id}`);
    return response.data;
  }


  async createDoctor(doctorData: Partial<Doctor>): Promise<Doctor> {
  const response = await api.post('/api/clinics/doctors', doctorData);
    return response.data;
  }


  async updateDoctor(id: string, doctorData: Partial<Doctor>): Promise<Doctor> {
  const response = await api.put(`/api/clinics/doctors/${id}`, doctorData);
    return response.data;
  }


  async deleteDoctor(id: string): Promise<void> {
  await api.delete(`/api/clinics/doctors/${id}`);
  }


  async getBookings(): Promise<Booking[]> {
  const response = await api.get('/api/clinics/bookings');
    return response.data;
  }


  async getBooking(id: string): Promise<Booking> {
  const response = await api.get(`/api/clinics/bookings/${id}`);
    return response.data;
  }


  async completeBooking(id: string): Promise<Booking> {
  const response = await api.patch(`/api/clinics/bookings/${id}/complete`);
    return response.data;
  }


  async createAvailability(doctorId: string, availabilities: any[]): Promise<any> {
  const response = await api.post(`/api/clinics/doctors/${doctorId}/availability`, { availabilities });
    return response.data;
  }


  async getAvailability(doctorId: string, params?: { startDate?: string, endDate?: string }): Promise<any[]> {
  const response = await api.get(`/api/clinics/doctors/${doctorId}/availability`, { params });
    return response.data;
  }


  async getInvoices(): Promise<any[]> {
  const response = await api.get('/api/clinics/invoices');
    return response.data;
  }


  async getDashboardStats(): Promise<any> {
  const response = await api.get('/api/clinics/dashboard/stats');
    return response.data;
  }

  async searchClinicData(params: any): Promise<any> {
    const response = await api.get('/api/clinics/search', { params });
    return response.data;
  }

  async getClinicStats(): Promise<any> {
    const response = await api.get('/api/clinics/stats');
    return response.data;
  }
}

export const clinicService = new ClinicService();
