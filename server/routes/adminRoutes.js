// ═══════════════════════════════════════
// ADMIN ROUTES
// ═══════════════════════════════════════
import { Router } from 'express';
import { getStats, getUsers, deleteUser } from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);

export default router;
