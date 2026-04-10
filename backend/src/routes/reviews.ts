import { Router } from 'express';
import { getReviews, createReview, updateReview, deleteReview } from '../controllers/reviews';
import { authenticateToken, isPatient } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/:doctorId', getReviews);

// Protected routes (patient only)
router.post('/', authenticateToken, isPatient, createReview);
router.put('/:id', authenticateToken, isPatient, updateReview);
router.delete('/:id', authenticateToken, isPatient, deleteReview);

export default router;
