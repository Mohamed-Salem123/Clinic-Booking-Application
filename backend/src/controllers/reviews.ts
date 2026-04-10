import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';

// Validation schemas
const reviewSchema = z.object({
  doctorId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

// Get reviews for a doctor
export const getReviews = async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;

    const reviews = await prisma.review.findMany({
      where: { doctorId },
      include: {
        patient: {
          select: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate average rating
    const ratings = reviews.map((review) => review.rating);
    const avgRating = ratings.length
      ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
      : null;

    return res.status(200).json({
      reviews: reviews.map((review) => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        patientName: review.patient.user.name,
        createdAt: review.createdAt,
      })),
      avgRating,
      totalCount: reviews.length,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Create a new review (patient only)
export const createReview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const reviewData = reviewSchema.parse(req.body);
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Get patient ID from user ID
    const patient = await prisma.patient.findFirst({
      where: { userId },
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient profile not found' });
    }

    // Check if doctor exists
    const doctor = await prisma.doctor.findUnique({
      where: { id: reviewData.doctorId },
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check if review already exists (optional - remove this check to allow multiple reviews)
    const existingReview = await prisma.review.findFirst({
      where: {
        doctorId: reviewData.doctorId,
        patientId: patient.id,
      },
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this doctor' });
    }

    // Create review (no requirement for completed booking)
    const review = await prisma.review.create({
      data: {
        doctorId: reviewData.doctorId,
        patientId: patient.id,
        rating: reviewData.rating,
        comment: reviewData.comment,
      },
      include: {
        patient: {
          select: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    return res.status(201).json({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      patientName: review.patient.user.name,
      createdAt: review.createdAt,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Update a review (patient only)
export const updateReview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const updateData = updateReviewSchema.parse(req.body);
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Get patient ID from user ID
    const patient = await prisma.patient.findFirst({
      where: { userId },
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient profile not found' });
    }

    // Find the review
    const review = await prisma.review.findFirst({
      where: {
        id,
        patientId: patient.id,
      },
    });

    if (!review) {
      return res.status(404).json({ message: 'Review not found or not authorized' });
    }

    // Update review
    const updatedReview = await prisma.review.update({
      where: { id },
      data: {
        rating: updateData.rating,
        comment: updateData.comment,
      },
      include: {
        patient: {
          select: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    return res.status(200).json({
      id: updatedReview.id,
      rating: updatedReview.rating,
      comment: updatedReview.comment,
      patientName: updatedReview.patient.user.name,
      createdAt: updatedReview.createdAt,
      updatedAt: updatedReview.updatedAt,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete a review (patient only)
export const deleteReview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Get patient ID from user ID
    const patient = await prisma.patient.findFirst({
      where: { userId },
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient profile not found' });
    }

    // Find the review
    const review = await prisma.review.findFirst({
      where: {
        id,
        patientId: patient.id,
      },
    });

    if (!review) {
      return res.status(404).json({ message: 'Review not found or not authorized' });
    }

    // Delete review
    await prisma.review.delete({
      where: { id },
    });

    return res.status(200).json({ message: 'Review deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};
