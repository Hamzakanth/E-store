// ═══════════════════════════════════════
// ORDER ROUTES
// ═══════════════════════════════════════
import { Router } from 'express';
import { placeOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus } from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { orderRules, validate } from '../middleware/validate.js';

const router = Router();

// Customer routes
router.post('/', protect, orderRules, validate, placeOrder);
router.get('/my', protect, getMyOrders);
router.get('/:id', protect, getOrderById);

// Admin routes
router.get('/', protect, adminOnly, getAllOrders);
router.put('/:id/status', protect, adminOnly, updateOrderStatus);

export default router;
