import axios from 'axios';
import { Review } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface CreateReviewRequest {
  doctorId: string;
  rating: number;
  comment?: string;
}

export interface UpdateReviewRequest {
  rating: number;
  comment?: string;
}

export const reviewService = {
  // Create a new review
  createReview: async (data: CreateReviewRequest): Promise<Review> => {
    const response = await api.post('/reviews', data);
    return response.data;
  },

  // Update an existing review
  updateReview: async (reviewId: string, data: UpdateReviewRequest): Promise<Review> => {
    const response = await api.put(`/reviews/${reviewId}`, data);
    return response.data;
  },

  // Delete a review
  deleteReview: async (reviewId: string): Promise<void> => {
    await api.delete(`/reviews/${reviewId}`);
  },

  // Get reviews for a doctor
  getDoctorReviews: async (doctorId: string, page = 1, limit = 10) => {
    const response = await api.get(`/reviews/${doctorId}`, {
      params: { page, limit }
    });
    return response.data;
  },

  // Get patient's own reviews
  getPatientReviews: async (): Promise<Review[]> => {
    const response = await api.get('/reviews/patient/my-reviews');
    return response.data;
  },
};
