// ═══════════════════════════════════════
// ORDER CONTROLLER — Place order, history, admin management
// ═══════════════════════════════════════
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import { apiResponse, paginate } from '../utils/helpers.js';

/**
 * POST /api/orders — Place a new order (decrement stock)
 */
export const placeOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress } = req.body;

    if (!items || items.length === 0) {
      return apiResponse(res, 400, null, 'No items in order');
    }

    // Validate products and build order items
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return apiResponse(res, 404, null, `Product ${item.product} not found`);
      }
      if (product.stock < item.quantity) {
        return apiResponse(res, 400, null, `Insufficient stock for ${product.name}. Available: ${product.stock}`);
      }

      const price = product.discountPrice || product.price;
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0]?.url || '',
        brand: product.brand,
        variant: item.variant || null,
        price,
        quantity: item.quantity,
      });
      subtotal += price * item.quantity;

      // Decrement stock
      product.stock -= item.quantity;
      await product.save();
    }

    const shippingCost = subtotal > 100 ? 0 : 9.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shippingCost + tax;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingCost,
      tax,
      total,
    });

    // Clear user's cart after placing order
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

    apiResponse(res, 201, order, 'Order placed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders/my — Get logged-in user's orders
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find({ user: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments({ user: req.user._id }),
    ]);

    apiResponse(res, 200, orders, 'Orders retrieved', paginate(total, page, limit));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders/:id — Get single order detail
 */
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return apiResponse(res, 404, null, 'Order not found');
    }

    // Ensure user can only see their own orders (unless admin)
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return apiResponse(res, 403, null, 'Not authorized to view this order');
    }

    apiResponse(res, 200, order, 'Order retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders — Admin get all orders
 */
export const getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = {};
    if (status) filter.status = status;

    const [orders, total] = await Promise.all([
      Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments(filter),
    ]);

    apiResponse(res, 200, orders, 'All orders retrieved', paginate(total, page, limit));
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/orders/:id/status — Admin update order status
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return apiResponse(res, 400, null, `Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return apiResponse(res, 404, null, 'Order not found');
    }

    order.status = status;
    if (status === 'delivered') order.deliveredAt = new Date();

    // If cancelled, restore stock
    if (status === 'cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        });
      }
    }

    await order.save();
    apiResponse(res, 200, order, 'Order status updated');
  } catch (error) {
    next(error);
  }
};
