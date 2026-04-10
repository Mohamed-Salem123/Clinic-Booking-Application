import api from './api';
import { Invoice } from '../types';

// Invoice service functions
export const getInvoices = async (): Promise<Invoice[]> => {
  const response = await api.get('/invoices');
  return response.data;
};

export const getInvoiceById = async (id: string): Promise<Invoice> => {
  const response = await api.get(`/invoices/${id}`);
  return response.data;
};

export const createInvoice = async (invoiceData: {
  bookingId: string;
  amount: number;
  dueDate: string;
  notes?: string;
}): Promise<Invoice> => {
  const response = await api.post('/invoices', invoiceData);
  return response.data;
};

export const updateInvoice = async (
  id: string,
  updateData: {
    status: 'PAID' | 'UNPAID';
    paidDate?: string;
    notes?: string;
  }
): Promise<Invoice> => {
  const response = await api.put(`/invoices/${id}`, updateData);
  return response.data;
};
