import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';

// Validation schemas
const doctorSchema = z.object({
  name: z.string().min(2),
  specialization: z.string().min(2),
  bio: z.string().optional(),
  photo: z.string().optional(),
});

// Availability schema - commented out as it's currently unused
// const availabilitySchema = z.object({
//   doctorId: z.string().uuid(),
//   date: z.string().refine((val) => !isNaN(Date.parse(val)), {
//     message: 'Invalid date format',
//   }),
//   startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
//     message: 'Invalid start time format',
//   }),
//   endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
//     message: 'Invalid end time format',
//   }),
// });

const searchSchema = z.object({
  city: z.string().optional(),
  date: z.string().optional(),
  name: z.string().optional(),
  specialization: z.string().optional(),
  page: z.string().transform(Number).optional(),
  limit: z.string().transform(Number).optional(),
});

// Get all doctors with filters
export const getDoctors = async (req: Request, res: Response) => {
  try {
    console.log('🔍 getDoctors called with query:', req.query);
    const { city, date, name, specialization, page = 1, limit = 10 } = searchSchema.parse(req.query);

    console.log('📋 Parsed search params:', { city, date, name, specialization, page, limit });

    const where = {
      ...(name && {
        name: { contains: name },
      }),
      ...(specialization && {
        specialization: { contains: specialization },
      }),
      ...(city && {
        clinic: { city: { contains: city } },
      }),
      ...(date && {
        availability: {
          some: {
            date: {
              gte: new Date(date),
              lt: new Date(new Date(date).setDate(new Date(date).getDate() + 1)),
            },
            status: 'AVAILABLE',
          },
        },
      }),
    };

    console.log('🔧 Where clause:', JSON.stringify(where, null, 2));

    // Count total
    const totalDoctors = await prisma.doctor.count({ where });
    console.log('📊 Total doctors found:', totalDoctors);

    // Get paginated results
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
          take: 1,
        },
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    console.log('👥 Doctors retrieved:', doctors.length);
    console.log('📝 Doctor details:', doctors.map(d => ({ id: d.id, name: d.name, clinic: d.clinic?.name })));

    // Calculate average rating for each doctor
    const doctorsWithAvgRating = doctors.map((doctor) => {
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
        clinic: doctor.clinic,
        avgRating,
        reviewCount: ratings.length,
        nextAvailable: doctor.availability[0]?.date || null,
      };
    });

    console.log('✅ Final response data length:', doctorsWithAvgRating.length);

    return res.status(200).json({
      data: doctorsWithAvgRating,
      total: totalDoctors,
      page,
      limit,
      totalPages: Math.ceil(totalDoctors / limit),
    });
  } catch (error) {
    console.error('Error in getDoctors:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get doctor by ID
export const getDoctorById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        clinic: {
          select: {
            id: true,
            name: true,
            city: true,
            address: true,
            phone: true,
          },
        },
        reviews: {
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
          orderBy: {
            createdAt: 'desc',
          },
        },
        availability: {
          where: {
            status: 'AVAILABLE',
            date: {
              gte: new Date(),
            },
          },
          orderBy: [
            { date: 'asc' },
            { startTime: 'asc' },
          ],
        },
      },
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Calculate average rating
    const ratings = doctor.reviews.map((review) => review.rating);
    const avgRating = ratings.length
      ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
      : null;

    const formattedDoctor = {
      ...doctor,
      avgRating,
      reviewCount: ratings.length,
      availability: doctor.availability,
      reviews: doctor.reviews.map((review) => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        patientName: review.patient.user.name,
        createdAt: review.createdAt,
      })),
    };

    return res.status(200).json(formattedDoctor);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get doctor availability
export const getDoctorAvailability = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const startDate = req.query.startDate
      ? new Date(req.query.startDate as string)
      : new Date();
    const endDate = req.query.endDate
      ? new Date(req.query.endDate as string)
      : new Date(startDate);
    
    // Add 30 days if no end date specified
    if (!req.query.endDate) {
      endDate.setDate(startDate.getDate() + 30);
    }

    const availability = await prisma.availability.findMany({
      where: {
        doctorId: id,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });

    return res.status(200).json(availability);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Add a new doctor (clinic only)
export const addDoctor = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const doctorData = doctorSchema.parse(req.body);
    const userId = req.userId;

    // Get the clinic associated with this user
    const clinic = await prisma.clinic.findFirst({
      where: { userId: userId as string },
    });

    if (!clinic) {
      return res.status(403).json({ message: 'No clinic found for this user' });
    }

    const doctor = await prisma.doctor.create({
      data: {
        ...doctorData,
        clinicId: clinic.id,
      },
    });

    return res.status(201).json(doctor);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Update a doctor (clinic only)
export const updateDoctor = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const doctorData = doctorSchema.parse(req.body);
    const userId = req.userId;

    // Get the clinic associated with this user
    const clinic = await prisma.clinic.findFirst({
      where: { userId: userId as string },
    });

    if (!clinic) {
      return res.status(403).json({ message: 'No clinic found for this user' });
    }

    // Check if doctor belongs to this clinic
    const existingDoctor = await prisma.doctor.findFirst({
      where: {
        id,
        clinicId: clinic.id,
      },
    });

    if (!existingDoctor) {
      return res.status(403).json({ message: 'Doctor not found or not authorized' });
    }

    const doctor = await prisma.doctor.update({
      where: { id },
      data: doctorData,
    });

    return res.status(200).json(doctor);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete a doctor (clinic only)
export const deleteDoctor = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // Get the clinic associated with this user
    const clinic = await prisma.clinic.findFirst({
      where: { userId: userId as string },
    });

    if (!clinic) {
      return res.status(403).json({ message: 'No clinic found for this user' });
    }

    // Check if doctor belongs to this clinic
    const existingDoctor = await prisma.doctor.findFirst({
      where: {
        id,
        clinicId: clinic.id,
      },
    });

    if (!existingDoctor) {
      return res.status(403).json({ message: 'Doctor not found or not authorized' });
    }

    await prisma.doctor.delete({
      where: { id },
    });

    return res.status(200).json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get top-rated doctors
export const getTopRatedDoctors = async (req: Request, res: Response) => {
  try {
    const { limit = 4 } = req.query;
    const limitNum = Number(limit);

    const doctors = await prisma.doctor.findMany({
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
          take: 1,
        },
      },
      take: limitNum,
    });

    // Calculate average rating for each doctor and sort by rating
    const doctorsWithAvgRating = doctors
      .map((doctor) => {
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
          nextAvailable: doctor.availability[0]?.date || null,
        };
      })
      .filter((doctor) => doctor.avgRating > 0) // Only include doctors with ratings
      .sort((a, b) => b.avgRating - a.avgRating) // Sort by rating descending
      .slice(0, limitNum);

    return res.status(200).json(doctorsWithAvgRating);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get available doctors by date
export const getAvailableDoctorsByDate = async (req: Request, res: Response) => {
  try {
    const { date } = req.query;
    
    if (!date) {
      return res.status(400).json({ message: 'Date parameter is required' });
    }

    const searchDate = new Date(date as string);
    const nextDay = new Date(searchDate);
    nextDay.setDate(searchDate.getDate() + 1);

    const doctors = await prisma.doctor.findMany({
      where: {
        availability: {
          some: {
            date: {
              gte: searchDate,
              lt: nextDay,
            },
            status: 'AVAILABLE',
          },
        },
      },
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
            date: {
              gte: searchDate,
              lt: nextDay,
            },
            status: 'AVAILABLE',
          },
          orderBy: {
            startTime: 'asc',
          },
        },
      },
    });

    // Calculate average rating for each doctor
    const doctorsWithAvgRating = doctors.map((doctor) => {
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
        clinic: doctor.clinic,
        avgRating,
        reviewCount: ratings.length,
        availableSlots: doctor.availability.length,
      };
    });

    return res.status(200).json(doctorsWithAvgRating);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};
