import { Router } from 'express';
import { getInvoices, getInvoiceById, createInvoice, updateInvoice } from '../controllers/invoices';
import { authenticateToken, isClinic } from '../middleware/auth';

const router = Router();

// Protected routes
router.get('/', authenticateToken, getInvoices);
router.get('/:id', authenticateToken, getInvoiceById);
router.post('/', authenticateToken, isClinic, createInvoice);
router.put('/:id', authenticateToken, isClinic, updateInvoice);

export default router;
