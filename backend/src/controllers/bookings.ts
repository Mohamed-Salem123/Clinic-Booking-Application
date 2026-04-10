import { Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';

// Validation schemas
const bookingSchema = z.object({
  doctorId: z.string().uuid(),
  availabilityId: z.string().uuid(),
  notes: z.string().optional(),
});

// Get all bookings for the authenticated user
export const getBookings = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const userRole = req.userRole;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    let bookings;

    if (userRole === 'PATIENT') {
      // Get patient ID from user ID
      const patient = await prisma.patient.findFirst({
        where: { userId },
      });

      if (!patient) {
        return res.status(404).json({ message: 'Patient profile not found' });
      }

      // Get bookings for patient
      bookings = await prisma.booking.findMany({
        where: { patientId: patient.id },
        include: {
          doctor: {
            select: {
              id: true,
              name: true,
              specialization: true,
              clinic: {
                select: {
                  name: true,
                  city: true,
                  address: true,
                },
              },
            },
          },
          availability: true,
          invoice: {
            select: {
              id: true,
              amount: true,
              status: true,
              issueDate: true,
              dueDate: true,
            },
          },
        },
        orderBy: { 
          availability: { date: 'desc' } 
        },
      });
    } else if (userRole === 'CLINIC') {
      // Get clinic ID from user ID
      const clinic = await prisma.clinic.findFirst({
        where: { userId },
      });

      if (!clinic) {
        return res.status(404).json({ message: 'Clinic profile not found' });
      }

      // Get bookings for all doctors in this clinic
      bookings = await prisma.booking.findMany({
        where: { 
          doctor: { 
            clinicId: clinic.id 
          } 
        },
        include: {
          doctor: {
            select: {
              id: true,
              name: true,
              specialization: true,
            },
          },
          patient: {
            select: {
              user: {
                select: {
                  name: true,
                  email: true,
                },
              },
            },
          },
          availability: true,
          invoice: {
            select: {
              id: true,
              amount: true,
              status: true,
              issueDate: true,
              dueDate: true,
            },
          },
        },
        orderBy: { 
          availability: { date: 'desc' } 
        },
      });
    } else {
      return res.status(403).json({ message: 'Unauthorized role' });
    }

    return res.status(200).json(bookings);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get booking by ID
export const getBookingById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const userId = req.userId;
    const userRole = req.userRole;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Find the booking
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        doctor: {
          select: {
            id: true,
            name: true,
            specialization: true,
            clinicId: true,
            clinic: {
              select: {
                name: true,
                city: true,
                address: true,
                userId: true,
              },
            },
          },
        },
        patient: {
          select: {
            id: true,
            userId: true,
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
        availability: true,
        invoice: true,
      },
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user has permission to view this booking
    if (
      userRole === 'PATIENT' &&
      booking.patient.userId !== userId
    ) {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }

    if (
      userRole === 'CLINIC' &&
      booking.doctor.clinic.userId !== userId
    ) {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }

    return res.status(200).json(booking);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Create a new booking (patient only)
export const createBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const bookingData = bookingSchema.parse(req.body);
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

    // Check if availability exists and is available
    const availability = await prisma.availability.findUnique({
      where: {
        id: bookingData.availabilityId,
        status: 'AVAILABLE',
      },
      include: {
        doctor: true,
      },
    });

    if (!availability) {
      return res.status(400).json({ message: 'Selected time slot not available' });
    }

    // Check if doctor exists
    const doctor = await prisma.doctor.findUnique({
      where: { id: bookingData.doctorId },
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Create booking transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update availability status
      const updatedAvailability = await tx.availability.update({
        where: { id: bookingData.availabilityId },
        data: { status: 'BOOKED' },
      });

      // Create booking
      const booking = await tx.booking.create({
        data: {
          doctorId: bookingData.doctorId,
          patientId: patient.id,
          availabilityId: bookingData.availabilityId,
          notes: bookingData.notes,
          status: 'SCHEDULED',
        },
        include: {
          doctor: {
            select: {
              name: true,
              specialization: true,
              clinic: {
                select: {
                  name: true,
                  city: true,
                  address: true,
                },
              },
            },
          },
          availability: true,
        },
      });

      return { booking, updatedAvailability };
    });

    return res.status(201).json(result.booking);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Update booking status
export const updateBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const { status, notes } = req.body as { status?: string; notes?: string };
    const userId = req.userId;
    const userRole = req.userRole;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Find the booking
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        doctor: {
          include: {
            clinic: true,
          },
        },
        patient: true,
      },
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check permissions
    if (userRole === 'PATIENT' && booking.patient.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized to update this booking' });
    }

    if (userRole === 'CLINIC' && booking.doctor.clinic.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized to update this booking' });
    }

    // Update the booking
    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: {
        ...(status && { status: status as any }),
        ...(notes && { notes }),
      },
      include: {
        doctor: true,
        patient: true,
        availability: true,
      },
    });

    return res.status(200).json(updatedBooking);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Cancel booking
export const cancelBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const userId = req.userId;
    const userRole = req.userRole;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Find the booking
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        doctor: {
          include: {
            clinic: true,
          },
        },
        patient: true,
        availability: true,
      },
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check permissions
    if (userRole === 'PATIENT' && booking.patient.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    if (userRole === 'CLINIC' && booking.doctor.clinic.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    // Cancel booking in a transaction
    await prisma.$transaction(async (tx) => {
      // Update booking status
      await tx.booking.update({
        where: { id },
        data: { status: 'CANCELLED' },
      });

      // Update availability status back to available
      await tx.availability.update({
        where: { id: booking.availabilityId },
        data: { status: 'AVAILABLE' },
      });
    });

    return res.status(200).json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};
