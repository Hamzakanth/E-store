// ═══════════════════════════════════════
// MESSAGE MODEL — Chat messages for real-time support
// ═══════════════════════════════════════
import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      index: true,
    },
    sender: {
      type: String,
      enum: ['customer', 'agent'],
      required: true,
    },
    senderUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    senderName: {
      type: String,
      default: 'Guest',
    },
    text: {
      type: String,
      required: [true, 'Message text is required'],
      maxlength: 2000,
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fetching room messages in order
messageSchema.index({ roomId: 1, createdAt: 1 });

const Message = mongoose.model('Message', messageSchema);
export default Message;
