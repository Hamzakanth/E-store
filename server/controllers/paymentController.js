// ═══════════════════════════════════════
// PAYMENT CONTROLLER — Stripe PaymentIntent flow
// ═══════════════════════════════════════
import Stripe from 'stripe';
import Order from '../models/Order.js';
import { apiResponse } from '../utils/helpers.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * POST /api/payments/create-intent — Create PaymentIntent, return clientSecret
 */
export const createPaymentIntent = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return apiResponse(res, 404, null, 'Order not found');
    }

    // Ensure the order belongs to the user
    if (order.user.toString() !== req.user._id.toString()) {
      return apiResponse(res, 403, null, 'Not authorized');
    }

    // Don't create duplicate intents
    if (order.paymentStatus === 'paid') {
      return apiResponse(res, 400, null, 'Order already paid');
    }

    // Create Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.total * 100), // Stripe uses cents
      currency: 'usd',
      metadata: {
        orderId: order._id.toString(),
        userId: req.user._id.toString(),
      },
    });

    // Save intent ID on order
    order.paymentIntentId = paymentIntent.id;
    await order.save();

    apiResponse(res, 200, {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    }, 'Payment intent created');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payments/webhook — Stripe webhook handler
 * IMPORTANT: Must use raw body (express.raw), registered BEFORE express.json()
 */
export const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body, // raw buffer
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error(`⚠️ Webhook signature verification failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded': {
      const paymentIntent = event.data.object;
      const orderId = paymentIntent.metadata.orderId;

      if (orderId) {
        await Order.findByIdAndUpdate(orderId, {
          paymentStatus: 'paid',
          status: 'processing',
          paidAt: new Date(),
        });
        console.log(`✅ Payment succeeded for order ${orderId}`);
      }
      break;
    }

    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object;
      const orderId = paymentIntent.metadata.orderId;

      if (orderId) {
        await Order.findByIdAndUpdate(orderId, {
          paymentStatus: 'failed',
        });
        console.log(`❌ Payment failed for order ${orderId}`);
      }
      break;
    }

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
};
