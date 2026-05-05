// ═══════════════════════════════════════
// UTILITY HELPERS
// ═══════════════════════════════════════
import jwt from 'jsonwebtoken';

/**
 * Generate a JWT token for a user
 */
export const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Build a consistent API response
 */
export const apiResponse = (res, statusCode, data = null, message = '', extra = {}) => {
  const response = { success: statusCode < 400, message };
  if (data !== null) response.data = data;
  Object.assign(response, extra);
  return res.status(statusCode).json(response);
};

/**
 * Build pagination info
 */
export const paginate = (total, page, limit) => ({
  count: total,
  totalPages: Math.ceil(total / limit),
  currentPage: page,
  perPage: limit,
});
