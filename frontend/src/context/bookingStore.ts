import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Booking } from '../types';
import * as bookingService from '../services/bookings';

interface BookingState {
  bookings: Booking[];
  selectedBooking: Booking | null;
  isLoading: boolean;
}

interface BookingStore extends BookingState {
  fetchBookings: () => Promise<void>;
  getBookingDetails: (id: string) => Promise<void>;
  createBooking: (bookingData: {
    doctorId: string;
    availabilityId: string;
    notes?: string;
  }) => Promise<Booking>;
  cancelBooking: (id: string) => Promise<void>;
  clearSelectedBooking: () => void;
}

export const useBookingStore = create<BookingStore>()(
  devtools((set, get) => ({
    bookings: [],
    selectedBooking: null,
    isLoading: false,

    // Fetch all bookings for the authenticated user
    fetchBookings: async () => {
      set({ isLoading: true });
      try {
        const bookings = await bookingService.getBookings();
        set({ bookings, isLoading: false });
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    // Get booking details by ID
    getBookingDetails: async (id: string) => {
      set({ isLoading: true });
      try {
        const booking = await bookingService.getBookingById(id);
        set({ selectedBooking: booking, isLoading: false });
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    // Create a new booking
    createBooking: async (bookingData) => {
      set({ isLoading: true });
      try {
        const booking = await bookingService.createBooking(bookingData);
        set((state) => ({ 
          bookings: [...state.bookings, booking], 
          isLoading: false 
        }));
        return booking;
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    // Cancel a booking
    cancelBooking: async (id: string) => {
      set({ isLoading: true });
      try {
        await bookingService.cancelBooking(id);
        set((state) => ({
          bookings: state.bookings.map(b => 
            b.id === id ? { ...b, status: 'CANCELLED' as const } : b
          ),
          selectedBooking: state.selectedBooking?.id === id 
            ? { ...state.selectedBooking, status: 'CANCELLED' as const } 
            : state.selectedBooking,
          isLoading: false,
        }));
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    // Clear selected booking
    clearSelectedBooking: () => {
      set({ selectedBooking: null });
    },
  }))
);
