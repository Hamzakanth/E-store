// ═══════════════════════════════════════
// CART CONTROLLER — Per-user server cart
// ═══════════════════════════════════════
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { apiResponse } from '../utils/helpers.js';

/**
 * GET /api/cart — Get user's cart
 */
export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price discountPrice stock images brand');

    if (!cart) {
      cart = { items: [], total: 0 };
    }

    apiResponse(res, 200, cart, 'Cart retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/cart — Add item to cart
 */
export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, variant = null } = req.body;

    // Validate product exists and has stock
    const product = await Product.findById(productId);
    if (!product) {
      return apiResponse(res, 404, null, 'Product not found');
    }
    if (product.stock < quantity) {
      return apiResponse(res, 400, null, `Only ${product.stock} items in stock`);
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    // Check if item already in cart
    const existingIdx = cart.items.findIndex(
      (item) => item.product.toString() === productId && item.variant === variant
    );

    if (existingIdx > -1) {
      cart.items[existingIdx].quantity += quantity;
    } else {
      cart.items.push({
        product: productId,
        name: product.name,
        image: product.images[0]?.url || '',
        brand: product.brand,
        variant,
        price: product.discountPrice || product.price,
        quantity,
      });
    }

    await cart.save();
    apiResponse(res, 200, cart, 'Item added to cart');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/cart/:itemId — Update item quantity
 */
export const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return apiResponse(res, 404, null, 'Cart not found');
    }

    const item = cart.items.id(req.params.itemId);
    if (!item) {
      return apiResponse(res, 404, null, 'Item not found in cart');
    }

    // Check stock
    const product = await Product.findById(item.product);
    if (product && product.stock < quantity) {
      return apiResponse(res, 400, null, `Only ${product.stock} items in stock`);
    }

    item.quantity = quantity;
    await cart.save();

    apiResponse(res, 200, cart, 'Cart updated');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/cart/:itemId — Remove item from cart
 */
export const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return apiResponse(res, 404, null, 'Cart not found');
    }

    cart.items = cart.items.filter(
      (item) => item._id.toString() !== req.params.itemId
    );
    await cart.save();

    apiResponse(res, 200, cart, 'Item removed from cart');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/cart — Clear cart
 */
export const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [] }
    );
    apiResponse(res, 200, null, 'Cart cleared');
  } catch (error) {
    next(error);
  }
};
