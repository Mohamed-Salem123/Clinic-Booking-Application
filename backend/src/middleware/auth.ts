import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';

// Define UserRole enum to match Prisma schema
export enum UserRole {
  PATIENT = "PATIENT",
  CLINIC = "CLINIC"
}

// Extend Express Request type
export interface AuthenticatedRequest extends Request {
  userId?: string;
  userRole?: UserRole;
}

// Verify JWT token middleware
export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      userId: string;
      role: UserRole;
    };

    // Verify the user exists in the database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // Attach user info to request
    req.userId = decoded.userId;
    req.userRole = decoded.role as UserRole;
    
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Check if user is a patient
export const isPatient = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Response | void => {
  if (req.userRole !== UserRole.PATIENT) {
    return res.status(403).json({ message: 'Access denied. Patient role required.' });
  }
  next();
};

// Check if user is a clinic
export const isClinic = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Response | void => {
  if (req.userRole !== UserRole.CLINIC) {
    return res.status(403).json({ message: 'Access denied. Clinic role required.' });
  }
  next();
};
