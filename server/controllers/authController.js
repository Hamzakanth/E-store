// ═══════════════════════════════════════
// AUTH CONTROLLER — Register, login, profile, password, address
// ═══════════════════════════════════════
import User from '../models/User.js';
import { generateToken, apiResponse } from '../utils/helpers.js';

/**
 * POST /api/auth/register
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return apiResponse(res, 400, null, 'Email already registered');
    }

    const user = await User.create({ name, email, password, phone });
    const token = generateToken(user._id);

    apiResponse(res, 201, {
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role },
      token,
    }, 'Registration successful');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user and include password for comparison
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return apiResponse(res, 401, null, 'Invalid email or password');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return apiResponse(res, 401, null, 'Invalid email or password');
    }

    const token = generateToken(user._id);

    apiResponse(res, 200, {
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, avatar: user.avatar },
      token,
    }, 'Login successful');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/profile
 */
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    apiResponse(res, 200, { user }, 'Profile retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/auth/profile
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatar } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (avatar) updates.avatar = avatar;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    apiResponse(res, 200, { user }, 'Profile updated');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/auth/password
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return apiResponse(res, 400, null, 'Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    const token = generateToken(user._id);

    apiResponse(res, 200, { token }, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/address
 */
export const addAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    // If this is marked as default, unset other defaults
    if (req.body.isDefault) {
      user.addresses.forEach((addr) => (addr.isDefault = false));
    }

    user.addresses.push(req.body);
    await user.save();

    apiResponse(res, 201, { addresses: user.addresses }, 'Address added');
  } catch (error) {
    next(error);
  }
};
