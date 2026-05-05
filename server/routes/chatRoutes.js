// ═══════════════════════════════════════
// CHAT ROUTES
// ═══════════════════════════════════════
import { Router } from 'express';
import { getChatHistory, getChatRooms, markAsRead } from '../controllers/chatController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/rooms', protect, adminOnly, getChatRooms);
router.get('/:roomId', protect, getChatHistory);
router.put('/:roomId/read', protect, markAsRead);

export default router;
