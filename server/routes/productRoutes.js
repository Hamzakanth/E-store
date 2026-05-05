// ═══════════════════════════════════════
// PRODUCT ROUTES
// ═══════════════════════════════════════
import { Router } from 'express';
import { getProducts, getProductById, createProduct, updateProduct, deleteProduct, addReview } from '../controllers/productController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { productRules, reviewRules, validate } from '../middleware/validate.js';
import { upload } from '../config/cloudinary.js';

const router = Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProductById);

// Customer route — add review
router.post('/:id/reviews', protect, reviewRules, validate, addReview);

// Admin routes
router.post('/', protect, adminOnly, upload.array('images', 5), productRules, validate, createProduct);
router.put('/:id', protect, adminOnly, upload.array('images', 5), updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
