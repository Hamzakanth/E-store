// ═══════════════════════════════════════
// AUTH ROUTES
// ═══════════════════════════════════════
import { Router } from 'express';
import { register, login, getProfile, updateProfile, changePassword, addAddress } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { registerRules, loginRules, changePasswordRules, addAddressRules, validate } from '../middleware/validate.js';

const router = Router();

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.get('/profile', protect, getProfile);
router.get('/me', protect, getProfile); // alias for session restore
router.put('/profile', protect, updateProfile);
router.put('/password', protect, changePasswordRules, validate, changePassword);
router.post('/address', protect, addAddressRules, validate, addAddress);

export default router;
