// ═══════════════════════════════════════
// CART ROUTES
// ═══════════════════════════════════════
import { Router } from 'express';
import { getCart, addToCart, updateCartItem, removeCartItem, clearCart } from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';
import { cartItemRules, validate } from '../middleware/validate.js';

const router = Router();

// All cart routes require authentication
router.use(protect);

router.get('/', getCart);
router.post('/', cartItemRules, validate, addToCart);
router.put('/:itemId', updateCartItem);
router.delete('/:itemId', removeCartItem);
router.delete('/', clearCart);

export default router;
