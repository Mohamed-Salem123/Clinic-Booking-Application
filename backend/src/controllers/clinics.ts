import { Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';

// Validation schemas
const clinicProfileSchema = z.object({
  name: z.string().min(2),
  city: z.string(),
  address: z.string(),
  phone: z.string(),
});

const availabilitySchema = z.object({
  date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format',
  }),
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid start time format',
  }),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid end time format',
  }),
});

// Get clinic profile
export const getClinicProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const clinic = await prisma.clinic.findFirst({
      where: { userId },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic profile not found' });
    }

    return res.status(200).json(clinic);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Update clinic profile
export const updateClinicProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const profileData = clinicProfileSchema.parse(req.body);
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const clinic = await prisma.clinic.findFirst({
      where: { userId },
    });

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic profile not found' });
    }

    const updatedClinic = await prisma.clinic.update({
      where: { id: clinic.id },
      data: profileData,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    return res.status(200).json(updatedClinic);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get clinic doctors
export const getClinicDoctors = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const clinic = await prisma.clinic.findFirst({
      where: { userId },
    });

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic profile not found' });
    }

    const doctors = await prisma.doctor.findMany({
      where: { clinicId: clinic.id },
      include: {
        reviews: {
          select: {
            rating: true,
          },
        },
        availability: {
          where: {
            date: {
              gte: new Date(),
            },
          },
          orderBy: {
            date: 'asc',
          },
        },
        bookings: {
          select: {
            id: true,
          },
        },
      },
    });

    // Calculate average rating for each doctor
    const doctorsWithStats = doctors.map((doctor) => {
      const ratings = doctor.reviews.map((review) => review.rating);
      const avgRating = ratings.length
        ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
        : null;

      return {
        id: doctor.id,
        name: doctor.name,
        specialization: doctor.specialization,
        bio: doctor.bio,
        photo: doctor.photo,
        avgRating,
        reviewCount: ratings.length,
        availabilityCount: doctor.availability.length,
        bookingCount: doctor.bookings.length,
        availability: doctor.availability,
      };
    });

    return res.status(200).json(doctorsWithStats);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get availability for a doctor
export const getAvailability = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { doctorId } = req.params as { doctorId: string };
    const userId = req.userId;
    const { startDate, endDate } = req.query;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const clinic = await prisma.clinic.findFirst({
      where: { userId },
    });

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic profile not found' });
    }

    // Check if doctor belongs to this clinic
    const doctor = await prisma.doctor.findFirst({
      where: {
        id: doctorId,
        clinicId: clinic.id,
      },
    });

    if (!doctor) {
      return res.status(403).json({ message: 'Doctor not found or not authorized' });
    }

    // Build date filter
    const dateFilter: any = { doctorId };
    
    if (startDate || endDate) {
      dateFilter.date = {};
      if (startDate) {
        dateFilter.date.gte = new Date(startDate as string);
      }
      if (endDate) {
        dateFilter.date.lte = new Date(endDate as string);
      }
    }

    const availability = await prisma.availability.findMany({
      where: dateFilter,
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });

    return res.status(200).json(availability);
  } catch (error) {
    console.error('Error fetching availability:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Add availability for a doctor
export const addAvailability = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { doctorId } = req.params as { doctorId: string };
    const { availabilities } = req.body;
    const userId = req.userId;

    console.log('Add availability request:', { doctorId, availabilities, userId });

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const clinic = await prisma.clinic.findFirst({
      where: { userId },
    });

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic profile not found' });
    }

    // Check if doctor belongs to this clinic
    const doctor = await prisma.doctor.findFirst({
      where: {
        id: doctorId,
        clinicId: clinic.id,
      },
    });

    if (!doctor) {
      return res.status(403).json({ message: 'Doctor not found or not authorized' });
    }

    // Validate that availabilities is an array
    if (!Array.isArray(availabilities)) {
      return res.status(400).json({ message: 'Availabilities must be an array' });
    }

    // Process each availability
    const results = [];
    const errors = [];

    for (const availabilityItem of availabilities) {
      try {
        console.log('Processing availability item:', availabilityItem);
        
        // Validate availability data
        const validatedData = availabilitySchema.parse(availabilityItem);
        
        // Parse dates
        const date = new Date(validatedData.date);
        const startTime = new Date(validatedData.startTime);
        const endTime = new Date(validatedData.endTime);

        console.log('Parsed dates:', { date, startTime, endTime });

        // Validate time range
        if (startTime >= endTime) {
          errors.push({ message: 'Start time must be before end time', data: availabilityItem });
          continue;
        }

        // Check for overlapping availability (simplified - just check exact matches)
        const existingSlot = await prisma.availability.findFirst({
          where: {
            doctorId,
            date: {
              equals: date,
            },
            startTime: {
              equals: startTime,
            },
            endTime: {
              equals: endTime,
            },
          },
        });

        if (existingSlot) {
          // Skip duplicate instead of erroring
          console.log('Skipping duplicate slot:', { date, startTime, endTime });
          continue;
        }

        // Create availability
        const availability = await prisma.availability.create({
          data: {
            doctorId,
            date,
            startTime,
            endTime,
            status: 'AVAILABLE',
          },
        });

        results.push(availability);
      } catch (error) {
        if (error instanceof z.ZodError) {
          errors.push({ message: error.errors, data: availabilityItem });
        } else {
          errors.push({ message: 'Failed to process availability', data: availabilityItem });
        }
      }
    }

    return res.status(201).json({ 
      created: results,
      errors: errors.length > 0 ? errors : undefined,
      message: `Created ${results.length} availability slots${errors.length > 0 ? ` with ${errors.length} errors` : ''}`
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Update availability
export const updateAvailability = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const availabilityData = availabilitySchema.parse(req.body);
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const clinic = await prisma.clinic.findFirst({
      where: { userId },
    });

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic profile not found' });
    }

    // Check if availability exists and belongs to a doctor in this clinic
    const availability = await prisma.availability.findFirst({
      where: {
        id,
        doctor: {
          clinicId: clinic.id,
        },
      },
      include: {
        booking: true,
      },
    });

    if (!availability) {
      return res.status(404).json({ message: 'Availability not found or not authorized' });
    }

    // Cannot update if already booked
    if (availability.status === 'BOOKED' || availability.booking) {
      return res.status(400).json({ message: 'Cannot update booked availability' });
    }

    // Parse dates
    const date = new Date(availabilityData.date);
    const startTime = new Date(availabilityData.startTime);
    const endTime = new Date(availabilityData.endTime);

    // Validate time range
    if (startTime >= endTime) {
      return res.status(400).json({ message: 'Start time must be before end time' });
    }

    // Check for overlapping availability (excluding this one)
    const overlappingAvailability = await prisma.availability.findFirst({
      where: {
        doctorId: availability.doctorId,
        id: { not: id },
        date: {
          equals: date,
        },
        OR: [
          {
            startTime: {
              lte: startTime,
            },
            endTime: {
              gt: startTime,
            },
          },
          {
            startTime: {
              lt: endTime,
            },
            endTime: {
              gte: endTime,
            },
          },
          {
            startTime: {
              gte: startTime,
            },
            endTime: {
              lte: endTime,
            },
          },
        ],
      },
    });

    if (overlappingAvailability) {
      return res.status(400).json({ message: 'Overlapping availability detected' });
    }

    // Update availability
    const updatedAvailability = await prisma.availability.update({
      where: { id },
      data: {
        date,
        startTime,
        endTime,
      },
    });

    return res.status(200).json(updatedAvailability);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete availability
export const deleteAvailability = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const clinic = await prisma.clinic.findFirst({
      where: { userId },
    });

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic profile not found' });
    }

    // Check if availability exists and belongs to a doctor in this clinic
    const availability = await prisma.availability.findFirst({
      where: {
        id,
        doctor: {
          clinicId: clinic.id,
        },
      },
      include: {
        booking: true,
      },
    });

    if (!availability) {
      return res.status(404).json({ message: 'Availability not found or not authorized' });
    }

    // Cannot delete if already booked
    if (availability.status === 'BOOKED' || availability.booking) {
      return res.status(400).json({ message: 'Cannot delete booked availability' });
    }

    // Delete availability
    await prisma.availability.delete({
      where: { id },
    });

    return res.status(200).json({ message: 'Availability deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Search doctors and appointments for clinic
const searchSchema = z.object({
  city: z.string().optional(),
  date: z.string().optional(),
  specialization: z.string().optional(),
  doctorName: z.string().optional(),
  patientName: z.string().optional(),
  time: z.string().optional(),
  type: z.enum(['doctors', 'appointments']).default('doctors'),
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('10'),
  sortBy: z.enum(['name', 'specialization', 'date', 'time', 'rating']).default('name'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export const searchClinicData = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const searchParams = searchSchema.parse(req.query);

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const clinic = await prisma.clinic.findFirst({
      where: { userId },
    });

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic profile not found' });
    }

    const {
      date,
      specialization,
      doctorName,
      patientName,
      time,
      type,
      page,
      limit,
      sortBy,
      sortOrder,
    } = searchParams;

    if (type === 'doctors') {
      // Search doctors
      const where = {
        clinicId: clinic.id,
        ...(doctorName && {
          name: { contains: doctorName, mode: 'insensitive' as const },
        }),
        ...(specialization && {
          specialization: { contains: specialization, mode: 'insensitive' as const },
        }),
      };

      const orderBy = (() => {
        switch (sortBy) {
          case 'name':
            return { name: sortOrder };
          case 'specialization':
            return { specialization: sortOrder };
          case 'rating':
            // We'll handle this after fetching
            return { name: 'asc' as const };
          default:
            return { name: sortOrder };
        }
      })();

      const doctors = await prisma.doctor.findMany({
        where,
        include: {
          clinic: {
            select: {
              name: true,
              city: true,
            },
          },
          reviews: {
            select: {
              rating: true,
            },
          },
          availability: {
            where: {
              status: 'AVAILABLE',
              date: {
                gte: new Date(),
              },
            },
            orderBy: {
              date: 'asc',
            },
            take: 3, // Show next 3 available slots
          },
          _count: {
            select: {
              bookings: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
      });

      const totalDoctors = await prisma.doctor.count({ where });

      // Calculate average rating and sort by rating if needed
      let doctorsWithRating = doctors.map((doctor) => {
        const ratings = doctor.reviews.map((review) => review.rating);
        const avgRating = ratings.length
          ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
          : 0;

        return {
          id: doctor.id,
          name: doctor.name,
          specialization: doctor.specialization,
          bio: doctor.bio,
          photo: doctor.photo,
          clinic: doctor.clinic,
          avgRating,
          reviewCount: ratings.length,
          totalBookings: doctor._count.bookings,
          nextAvailableSlots: doctor.availability,
          createdAt: doctor.createdAt,
          updatedAt: doctor.updatedAt,
        };
      });

      if (sortBy === 'rating') {
        doctorsWithRating = doctorsWithRating.sort((a, b) => {
          return sortOrder === 'asc' ? a.avgRating - b.avgRating : b.avgRating - a.avgRating;
        });
      }

      return res.status(200).json({
        data: doctorsWithRating,
        total: totalDoctors,
        page,
        limit,
        totalPages: Math.ceil(totalDoctors / limit),
        type: 'doctors',
      });
    } else {
      // Search appointments
      let whereConditions: any = {
        doctor: {
          clinicId: clinic.id,
        },
      };

      if (doctorName) {
        whereConditions.doctor = {
          ...whereConditions.doctor,
          name: { contains: doctorName, mode: 'insensitive' },
        };
      }

      if (patientName) {
        whereConditions.patient = {
          user: {
            name: { contains: patientName, mode: 'insensitive' },
          },
        };
      }

      if (date) {
        whereConditions.availability = {
          date: {
            gte: new Date(date),
            lt: new Date(new Date(date).setDate(new Date(date).getDate() + 1)),
          },
        };
      }

      if (time) {
        whereConditions.availability = {
          ...whereConditions.availability,
          startTime: { gte: new Date(`1970-01-01T${time}:00Z`) },
        };
      }

      const orderBy = (() => {
        switch (sortBy) {
          case 'date':
            return { availability: { date: sortOrder } };
          case 'time':
            return { availability: { startTime: sortOrder } };
          case 'name':
            return { doctor: { name: sortOrder } };
          default:
            return { createdAt: sortOrder };
        }
      })();

      const bookings = await prisma.booking.findMany({
        where: whereConditions,
        include: {
          doctor: {
            select: {
              id: true,
              name: true,
              specialization: true,
            },
          },
          patient: {
            include: {
              user: {
                select: {
                  name: true,
                  email: true,
                },
              },
            },
          },
          availability: {
            select: {
              date: true,
              startTime: true,
              endTime: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
      });

      const totalBookings = await prisma.booking.count({ where: whereConditions });

      const formattedBookings = bookings.map((booking) => ({
        id: booking.id,
        status: booking.status,
        notes: booking.notes,
        createdAt: booking.createdAt,
        updatedAt: booking.updatedAt,
        doctor: booking.doctor,
        patient: {
          id: booking.patient.id,
          name: booking.patient.user.name,
          email: booking.patient.user.email,
        },
        appointment: {
          date: booking.availability.date,
          startTime: booking.availability.startTime,
          endTime: booking.availability.endTime,
        },
      }));

      return res.status(200).json({
        data: formattedBookings,
        total: totalBookings,
        page,
        limit,
        totalPages: Math.ceil(totalBookings / limit),
        type: 'appointments',
      });
    }
  } catch (error) {
    console.error('Error searching clinic data:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get clinic statistics
export const getClinicStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const clinic = await prisma.clinic.findFirst({
      where: { userId },
    });

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic profile not found' });
    }

    // Get counts
    const totalDoctors = await prisma.doctor.count({
      where: { clinicId: clinic.id },
    });

    const totalBookings = await prisma.booking.count({
      where: {
        doctor: {
          clinicId: clinic.id,
        },
      },
    });

    const completedBookings = await prisma.booking.count({
      where: {
        doctor: {
          clinicId: clinic.id,
        },
        status: 'COMPLETED',
      },
    });

    const upcomingBookings = await prisma.booking.count({
      where: {
        doctor: {
          clinicId: clinic.id,
        },
        status: 'SCHEDULED',
        availability: {
          date: {
            gte: new Date(),
          },
        },
      },
    });

    const totalAvailability = await prisma.availability.count({
      where: {
        doctor: {
          clinicId: clinic.id,
        },
        status: 'AVAILABLE',
        date: {
          gte: new Date(),
        },
      },
    });

    // Average rating across all doctors
    const doctors = await prisma.doctor.findMany({
      where: { clinicId: clinic.id },
      include: {
        reviews: {
          select: {
            rating: true,
          },
        },
      },
    });

    const allRatings = doctors.flatMap(doctor => doctor.reviews.map(review => review.rating));
    const avgClinicRating = allRatings.length > 0
      ? allRatings.reduce((sum, rating) => sum + rating, 0) / allRatings.length
      : 0;

    return res.status(200).json({
      totalDoctors,
      totalBookings,
      completedBookings,
      upcomingBookings,
      totalAvailability,
      avgClinicRating,
      totalReviews: allRatings.length,
    });
  } catch (error) {
    console.error('Error getting clinic stats:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
