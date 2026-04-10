import api from './api';
import { Review } from '../types';

// Reviews service functions
export const getDoctorReviews = async (doctorId: string): Promise<{
  reviews: Review[];
  avgRating: number;
  totalCount: number;
}> => {
  const response = await api.get(`/reviews/${doctorId}`);
  return response.data;
};

export const createReview = async (reviewData: {
  doctorId: string;
  rating: number;
  comment?: string;
}): Promise<Review> => {
  const response = await api.post('/reviews', reviewData);
  return response.data;
};

export const updateReview = async (
  id: string,
  updateData: {
    rating: number;
    comment?: string;
  }
): Promise<Review> => {
  const response = await api.put(`/reviews/${id}`, updateData);
  return response.data;
};

export const deleteReview = async (id: string): Promise<{ message: string }> => {
  const response = await api.delete(`/reviews/${id}`);
  return response.data;
};
