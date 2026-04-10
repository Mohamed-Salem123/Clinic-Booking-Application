// Types for the entire application

export enum UserRole {
  PATIENT = "PATIENT",
  CLINIC = "CLINIC"
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  address?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface PatientRegistration {
  name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

export interface ClinicRegistration {
  name: string;
  email: string;
  password: string;
  city: string;
  address: string;
  phone: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  clinicId: string;
  bio?: string;
  photo?: string;
  clinic?: {
    name: string;
    city: string;
    address?: string;
  };
  avgRating?: number;
  reviewCount?: number;
  nextAvailable?: string;
}

export interface DoctorDetails extends Doctor {
  reviews: Review[];
  availability: Availability[];
}

export interface Availability {
  id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'AVAILABLE' | 'BOOKED';
}

export interface Booking {
  id: string;
  doctorId: string;
  patientId: string;
  availabilityId: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
  doctor: {
    name: string;
    specialization: string;
    clinic: {
      name: string;
      city: string;
      address: string;
    };
  };
  patient?: {
    user?: {
      name: string;
      email: string;
    }
  };
  availability: Availability;
  invoice?: Invoice;
}

export interface Invoice {
  id: string;
  bookingId: string;
  clinicId: string;
  patientId: string;
  amount: number;
  status: 'UNPAID' | 'PAID';
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  notes?: string;
}

export interface Review {
  id: string;
  doctorId: string;
  patientName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface SearchParams {
  city?: string;
  date?: string;
  name?: string;
  specialization?: string;
  page?: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
