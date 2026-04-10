import { Router } from 'express';
import { login, registerPatient, registerClinic, getCurrentUser } from '../controllers/auth';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Authentication routes
router.post('/login', login);
router.post('/register/patient', registerPatient);
router.post('/register/clinic', registerClinic);
router.get('/me', authenticateToken, getCurrentUser);

export default router;
