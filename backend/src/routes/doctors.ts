import { Router } from 'express';
import { getDoctors, getDoctorById, getDoctorAvailability, addDoctor, updateDoctor, deleteDoctor, getTopRatedDoctors, getAvailableDoctorsByDate } from '../controllers/doctors';
import { authenticateToken, isClinic } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/', getDoctors);
router.get('/top-rated', getTopRatedDoctors);
router.get('/available', getAvailableDoctorsByDate);
router.get('/:id', getDoctorById);
router.get('/:id/availability', getDoctorAvailability);

// Protected routes (clinic only)
router.post('/', authenticateToken, isClinic, addDoctor);
router.put('/:id', authenticateToken, isClinic, updateDoctor);
router.delete('/:id', authenticateToken, isClinic, deleteDoctor);

export default router;
