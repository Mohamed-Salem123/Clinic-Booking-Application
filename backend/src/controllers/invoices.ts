import { Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';

// Validation schemas
const invoiceSchema = z.object({
  bookingId: z.string().uuid(),
  amount: z.number().positive(),
  dueDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format',
  }),
  notes: z.string().optional(),
});

const updateInvoiceSchema = z.object({
  status: z.enum(['PAID', 'UNPAID']),
  paidDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format',
  }).optional(),
  notes: z.string().optional(),
});

// Get all invoices for the authenticated user
export const getInvoices = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const userRole = req.userRole;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    let invoices;

    if (userRole === 'PATIENT') {
      // Get patient ID from user ID
      const patient = await prisma.patient.findFirst({
        where: { userId },
      });

      if (!patient) {
        return res.status(404).json({ message: 'Patient profile not found' });
      }

      // Get invoices for patient
      invoices = await prisma.invoice.findMany({
        where: { patientId: patient.id },
        include: {
          clinic: {
            select: {
              name: true,
              city: true,
              address: true,
              phone: true,
            },
          },
          booking: {
            select: {
              doctor: {
                select: {
                  name: true,
                  specialization: true,
                },
              },
              availability: true,
            },
          },
        },
        orderBy: { issueDate: 'desc' },
      });
    } else if (userRole === 'CLINIC') {
      // Get clinic ID from user ID
      const clinic = await prisma.clinic.findFirst({
        where: { userId },
      });

      if (!clinic) {
        return res.status(404).json({ message: 'Clinic profile not found' });
      }

      // Get invoices for clinic
      invoices = await prisma.invoice.findMany({
        where: { clinicId: clinic.id },
        include: {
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
          booking: {
            select: {
              doctor: {
                select: {
                  name: true,
                  specialization: true,
                },
              },
              availability: true,
            },
          },
        },
        orderBy: { issueDate: 'desc' },
      });
    } else {
      return res.status(403).json({ message: 'Unauthorized role' });
    }

    return res.status(200).json(invoices);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get invoice by ID
export const getInvoiceById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const userId = req.userId;
    const userRole = req.userRole;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Find the invoice
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        clinic: true,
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
        booking: {
          include: {
            doctor: true,
            availability: true,
          },
        },
      },
    });

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Check permissions
    if (
      userRole === 'PATIENT' &&
      invoice.patient.userId !== userId
    ) {
      return res.status(403).json({ message: 'Not authorized to view this invoice' });
    }

    if (
      userRole === 'CLINIC' &&
      invoice.clinic.userId !== userId
    ) {
      return res.status(403).json({ message: 'Not authorized to view this invoice' });
    }

    return res.status(200).json(invoice);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Create a new invoice (clinic only)
export const createInvoice = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const invoiceData = invoiceSchema.parse(req.body);
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Get clinic ID from user ID
    const clinic = await prisma.clinic.findFirst({
      where: { userId },
    });

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic profile not found' });
    }

    // Check if booking exists
    const booking = await prisma.booking.findUnique({
      where: { id: invoiceData.bookingId },
      include: {
        doctor: true,
        patient: true,
        invoice: true,
      },
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if booking belongs to this clinic
    if (booking.doctor.clinicId !== clinic.id) {
      return res.status(403).json({ message: 'Not authorized to create invoice for this booking' });
    }

    // Check if invoice already exists for this booking
    if (booking.invoice) {
      return res.status(400).json({ message: 'Invoice already exists for this booking' });
    }

    // Create invoice
    const invoice = await prisma.invoice.create({
      data: {
        bookingId: invoiceData.bookingId,
        clinicId: clinic.id,
        patientId: booking.patientId,
        amount: invoiceData.amount,
        status: 'UNPAID',
        dueDate: new Date(invoiceData.dueDate),
        notes: invoiceData.notes,
      },
      include: {
        booking: {
          include: {
            doctor: {
              select: {
                name: true,
                specialization: true,
              },
            },
            availability: true,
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
      },
    });

    return res.status(201).json(invoice);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Update invoice status (clinic only)
export const updateInvoice = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const updateData = updateInvoiceSchema.parse(req.body);
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Get clinic ID from user ID
    const clinic = await prisma.clinic.findFirst({
      where: { userId },
    });

    if (!clinic) {
      return res.status(404).json({ message: 'Clinic profile not found' });
    }

    // Find the invoice
    const invoice = await prisma.invoice.findFirst({
      where: {
        id,
        clinicId: clinic.id,
      },
    });

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found or not authorized' });
    }

    // Update invoice
    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: {
        status: updateData.status,
        paidDate: updateData.status === 'PAID' 
          ? (updateData.paidDate ? new Date(updateData.paidDate) : new Date())
          : null,
        notes: updateData.notes,
      },
      include: {
        booking: {
          include: {
            doctor: true,
            availability: true,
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
      },
    });

    return res.status(200).json(updatedInvoice);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
};
