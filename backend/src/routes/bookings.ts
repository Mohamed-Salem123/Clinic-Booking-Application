import { Router } from 'express';
import { getBookings, getBookingById, createBooking, updateBooking, cancelBooking } from '../controllers/bookings';
import { authenticateToken, isPatient } from '../middleware/auth';

const router = Router();

// Protected routes (patient only)
router.get('/', authenticateToken, getBookings);
router.get('/:id', authenticateToken, getBookingById);
router.post('/', authenticateToken, isPatient, createBooking);
router.put('/:id', authenticateToken, updateBooking);
router.delete('/:id', authenticateToken, cancelBooking);

export default router;
