// ═══════════════════════════════════════
// ADMIN CONTROLLER — Stats, users management
// ═══════════════════════════════════════
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { apiResponse } from '../utils/helpers.js';

/**
 * GET /api/admin/stats — Dashboard statistics with aggregation pipeline
 */
export const getStats = async (req, res, next) => {
  try {
    // Run all aggregations in parallel
    const [
      revenueResult,
      totalOrders,
      totalProducts,
      totalUsers,
      monthlySales,
      ordersByBrand,
      recentOrders,
    ] = await Promise.all([
      // Total revenue (only paid orders)
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),

      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments({ role: 'customer' }),

      // Monthly sales (last 12 months)
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            revenue: { $sum: '$total' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),

      // Orders by brand (aggregate from order items)
      Order.aggregate([
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.brand',
            count: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // Recent 10 orders
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    const stats = {
      totalRevenue: revenueResult[0]?.total || 0,
      totalOrders,
      totalProducts,
      totalUsers,
      monthlySales: monthlySales.map((m) => ({
        month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
        revenue: m.revenue,
        orders: m.count,
      })),
      ordersByBrand: ordersByBrand.map((b) => ({
        brand: b._id || 'unknown',
        orders: b.count,
        revenue: b.revenue,
      })),
      recentOrders,
    };

    apiResponse(res, 200, stats, 'Admin stats retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/users — List all users
 */
export const getUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(),
    ]);

    // Enrich with order count
    const enriched = await Promise.all(
      users.map(async (user) => {
        const orderCount = await Order.countDocuments({ user: user._id });
        return { ...user, orderCount };
      })
    );

    apiResponse(res, 200, enriched, 'Users retrieved', {
      count: total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/users/:id — Delete a user
 */
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return apiResponse(res, 404, null, 'User not found');
    }
    if (user.role === 'admin') {
      return apiResponse(res, 400, null, 'Cannot delete admin users');
    }

    await User.findByIdAndDelete(req.params.id);
    apiResponse(res, 200, null, 'User deleted');
  } catch (error) {
    next(error);
  }
};
