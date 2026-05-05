// ═══════════════════════════════════════
// PRODUCT CONTROLLER — CRUD, filtering, search, reviews
// ═══════════════════════════════════════
import Product from '../models/Product.js';
import { apiResponse, paginate } from '../utils/helpers.js';
import { cloudinary } from '../config/cloudinary.js';

/**
 * GET /api/products — Public listing with filters, search, sort, pagination
 */
export const getProducts = async (req, res, next) => {
  try {
    const {
      brand, category, minPrice, maxPrice, rating,
      search, sort, page = 1, limit = 12, inStock, featured, isNew,
    } = req.query;

    const filter = { isActive: true };

    if (brand) filter.brand = brand.toLowerCase();
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (rating) filter.rating = { $gte: Number(rating) };
    if (inStock === 'true') filter.stock = { $gt: 0 };
    if (featured === 'true') filter.isFeatured = true;
    if (isNew === 'true') filter.isNew = true;

    // Text search
    if (search) {
      filter.$text = { $search: search };
    }

    // Sorting
    let sortObj = { createdAt: -1 }; // default: newest
    if (sort === 'price-low') sortObj = { price: 1 };
    else if (sort === 'price-high') sortObj = { price: -1 };
    else if (sort === 'rating') sortObj = { rating: -1 };
    else if (sort === 'popular') sortObj = { numReviews: -1 };

    const pageNum = Math.max(1, Number(page));
    const perPage = Math.min(50, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * perPage;

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortObj).skip(skip).limit(perPage).lean(),
      Product.countDocuments(filter),
    ]);

    apiResponse(res, 200, products, 'Products retrieved', paginate(total, pageNum, perPage));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/products/:id — Single product detail
 */
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('reviews.user', 'name avatar');

    if (!product) {
      return apiResponse(res, 404, null, 'Product not found');
    }

    apiResponse(res, 200, product, 'Product retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/products — Admin create product
 */
export const createProduct = async (req, res, next) => {
  try {
    const productData = { ...req.body };

    // Handle specs as JSON string from form data
    if (typeof productData.specs === 'string') {
      try { productData.specs = JSON.parse(productData.specs); } catch {}
    }

    // Handle colors as JSON string
    if (typeof productData.colors === 'string') {
      try { productData.colors = JSON.parse(productData.colors); } catch {}
    }

    // Handle image uploads via Multer/Cloudinary
    if (req.files && req.files.length > 0) {
      productData.images = req.files.map((file) => ({
        url: file.path,
        publicId: file.filename,
      }));
    } else if (productData.imageUrl) {
      // Fallback: accept a direct URL
      productData.images = [{ url: productData.imageUrl }];
      delete productData.imageUrl;
    }

    const product = await Product.create(productData);
    apiResponse(res, 201, product, 'Product created');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/products/:id — Admin update product
 */
export const updateProduct = async (req, res, next) => {
  try {
    const updates = { ...req.body };

    if (typeof updates.specs === 'string') {
      try { updates.specs = JSON.parse(updates.specs); } catch {}
    }
    if (typeof updates.colors === 'string') {
      try { updates.colors = JSON.parse(updates.colors); } catch {}
    }

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      updates.images = req.files.map((file) => ({
        url: file.path,
        publicId: file.filename,
      }));
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return apiResponse(res, 404, null, 'Product not found');
    }

    apiResponse(res, 200, product, 'Product updated');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/products/:id — Admin delete product
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return apiResponse(res, 404, null, 'Product not found');
    }

    // Delete images from Cloudinary
    for (const img of product.images) {
      if (img.publicId) {
        try { await cloudinary.uploader.destroy(img.publicId); } catch {}
      }
    }

    await Product.findByIdAndDelete(req.params.id);
    apiResponse(res, 200, null, 'Product deleted');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/products/:id/reviews — Customer add/update review
 */
export const addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return apiResponse(res, 404, null, 'Product not found');
    }

    // Check if user already reviewed
    const existingIdx = product.reviews.findIndex(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (existingIdx > -1) {
      // Update existing review
      product.reviews[existingIdx].rating = Number(rating);
      product.reviews[existingIdx].comment = comment;
    } else {
      // Add new review
      product.reviews.push({
        user: req.user._id,
        name: req.user.name,
        rating: Number(rating),
        comment,
      });
    }

    // Recalculate average rating
    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.numReviews;

    await product.save();
    apiResponse(res, 201, product, 'Review submitted');
  } catch (error) {
    next(error);
  }
};
