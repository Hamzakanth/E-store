// ═══════════════════════════════════════
// PAYMENT ROUTES
// ═══════════════════════════════════════
import { Router } from 'express';
import { createPaymentIntent } from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Note: The webhook route is registered directly in server.js BEFORE express.json()
router.post('/create-intent', protect, createPaymentIntent);

export default router;
