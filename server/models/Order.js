// ═══════════════════════════════════════
// ORDER MODEL — Customer orders with line items
// ═══════════════════════════════════════
import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:    { type: String, required: true },
  image:   { type: String },
  brand:   { type: String },
  variant: { type: String },
  price:   { type: Number, required: true },
  quantity:{ type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [orderItemSchema],
    shippingAddress: {
      fullName: { type: String, required: true },
      email:    { type: String, required: true },
      phone:    { type: String },
      address:  { type: String, required: true },
      city:     { type: String, required: true },
      state:    { type: String },
      zip:      { type: String, required: true },
      country:  { type: String, default: 'US' },
    },
    subtotal: {
      type: Number,
      required: true,
    },
    shippingCost: {
      type: Number,
      default: 0,
    },
    tax: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'failed', 'refunded'],
      default: 'unpaid',
    },
    paymentIntentId: {
      type: String, // Stripe PaymentIntent ID
    },
    paidAt: {
      type: Date,
    },
    deliveredAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for querying
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentIntentId: 1 });

const Order = mongoose.model('Order', orderSchema);
export default Order;
