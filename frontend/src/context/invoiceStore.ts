import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Invoice } from '../types';
import * as invoiceService from '../services/invoices';

interface InvoiceState {
  invoices: Invoice[];
  selectedInvoice: Invoice | null;
  isLoading: boolean;
}

interface InvoiceStore extends InvoiceState {
  fetchInvoices: () => Promise<void>;
  getInvoiceDetails: (id: string) => Promise<void>;
  createInvoice: (invoiceData: {
    bookingId: string;
    amount: number;
    dueDate: string;
    notes?: string;
  }) => Promise<Invoice>;
  updateInvoiceStatus: (
    id: string,
    status: 'PAID' | 'UNPAID',
    paidDate?: string,
    notes?: string
  ) => Promise<void>;
  clearSelectedInvoice: () => void;
}

export const useInvoiceStore = create<InvoiceStore>()(
  devtools((set) => ({
    invoices: [],
    selectedInvoice: null,
    isLoading: false,

    // Fetch all invoices for the authenticated user
    fetchInvoices: async () => {
      set({ isLoading: true });
      try {
        const invoices = await invoiceService.getInvoices();
        set({ invoices, isLoading: false });
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    // Get invoice details by ID
    getInvoiceDetails: async (id: string) => {
      set({ isLoading: true });
      try {
        const invoice = await invoiceService.getInvoiceById(id);
        set({ selectedInvoice: invoice, isLoading: false });
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    // Create a new invoice
    createInvoice: async (invoiceData) => {
      set({ isLoading: true });
      try {
        const invoice = await invoiceService.createInvoice(invoiceData);
        set((state) => ({
          invoices: [...state.invoices, invoice],
          isLoading: false,
        }));
        return invoice;
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    // Update invoice status
    updateInvoiceStatus: async (id, status, paidDate, notes) => {
      set({ isLoading: true });
      try {
        const updatedInvoice = await invoiceService.updateInvoice(id, {
          status,
          paidDate,
          notes,
        });
        
        set((state) => ({
          invoices: state.invoices.map((invoice) =>
            invoice.id === id ? updatedInvoice : invoice
          ),
          selectedInvoice: state.selectedInvoice?.id === id ? updatedInvoice : state.selectedInvoice,
          isLoading: false,
        }));
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    // Clear selected invoice
    clearSelectedInvoice: () => {
      set({ selectedInvoice: null });
    },
  }))
);
