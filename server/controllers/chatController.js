// ═══════════════════════════════════════
// CHAT CONTROLLER — REST endpoints for chat history
// ═══════════════════════════════════════
import Message from '../models/Message.js';
import { apiResponse } from '../utils/helpers.js';

/**
 * GET /api/chat/:roomId — Get chat history for a room
 */
export const getChatHistory = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const limit = Math.min(100, Number(req.query.limit) || 50);
    const before = req.query.before; // cursor-based pagination

    const filter = { roomId };
    if (before) {
      filter.createdAt = { $lt: new Date(before) };
    }

    const messages = await Message.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    // Return in chronological order
    messages.reverse();

    apiResponse(res, 200, messages, 'Chat history retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/chat/rooms — Admin: get all active chat rooms
 */
export const getChatRooms = async (req, res, next) => {
  try {
    // Aggregate to get unique rooms with last message and unread count
    const rooms = await Message.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$roomId',
          lastMessage: { $first: '$text' },
          lastSender: { $first: '$sender' },
          lastMessageAt: { $first: '$createdAt' },
          senderName: { $first: '$senderName' },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$read', false] }, { $eq: ['$sender', 'customer'] }] },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { lastMessageAt: -1 } },
    ]);

    apiResponse(res, 200, rooms, 'Chat rooms retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/chat/:roomId/read — Mark all messages in a room as read
 */
export const markAsRead = async (req, res, next) => {
  try {
    await Message.updateMany(
      { roomId: req.params.roomId, read: false, sender: 'customer' },
      { read: true }
    );

    apiResponse(res, 200, null, 'Messages marked as read');
  } catch (error) {
    next(error);
  }
};
