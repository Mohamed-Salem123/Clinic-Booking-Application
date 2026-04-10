import { Router } from 'express';
import { 
  getClinicProfile, 
  updateClinicProfile, 
  getClinicDoctors, 
  getAvailability, 
  addAvailability, 
  updateAvailability, 
  deleteAvailability,
  searchClinicData,
  getClinicStats
} from '../controllers/clinics';
import { addDoctor, updateDoctor, deleteDoctor, getDoctorById } from '../controllers/doctors';
import { authenticateToken, isClinic } from '../middleware/auth';

const router = Router();

// Protected routes (clinic only)
router.get('/profile', authenticateToken, isClinic, getClinicProfile);
router.put('/profile', authenticateToken, isClinic, updateClinicProfile);

// Doctor management for clinics
router.get('/doctors', authenticateToken, isClinic, getClinicDoctors);
// Get a single doctor by ID (for clinic's own doctors)
router.get('/doctors/:id', authenticateToken, isClinic, getDoctorById);
router.post('/doctors', authenticateToken, isClinic, addDoctor);
router.put('/doctors/:id', authenticateToken, isClinic, updateDoctor);
router.delete('/doctors/:id', authenticateToken, isClinic, deleteDoctor);

// Availability management
router.get('/doctors/:doctorId/availability', authenticateToken, isClinic, getAvailability);
router.post('/doctors/:doctorId/availability', authenticateToken, isClinic, addAvailability);
router.put('/availability/:id', authenticateToken, isClinic, updateAvailability);
router.delete('/availability/:id', authenticateToken, isClinic, deleteAvailability);

// Search and statistics
router.get('/search', authenticateToken, isClinic, searchClinicData);
router.get('/stats', authenticateToken, isClinic, getClinicStats);

export default router;
