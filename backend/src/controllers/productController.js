import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';
import { saveProductImage, removeProductImage } from '../services/uploadService.js';

// GET /api/products
export const getProducts = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    stockStatus = '',
    minPrice,
    maxPrice,
    activeOnly = 'false',
    sort = 'newest',
    page = 1,
    limit = 20,
  } = req.query;

  const filter = {};
  if (activeOnly === 'true') filter.isActive = true;

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { sku: regex }];
  }

  if (category && mongoose.Types.ObjectId.isValid(category)) {
    filter.category = category;
  }

  if (minPrice !== undefined && minPrice !== '') {
    filter.price = { ...filter.price, $gte: Number(minPrice) };
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    filter.price = { ...filter.price, $lte: Number(maxPrice) };
  }

  if (stockStatus === 'out_of_stock') {
    filter.quantity = { $lte: 0 };
  } else if (stockStatus === 'low_stock') {
    filter.$expr = { $and: [{ $gt: ['$quantity', 0] }, { $lte: ['$quantity', '$lowStockThreshold'] }] };
  } else if (stockStatus === 'in_stock') {
    filter.$expr = { $gt: ['$quantity', '$lowStockThreshold'] };
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    name_asc: { name: 1 },
    stock_asc: { quantity: 1 },
    stock_desc: { quantity: -1 },
  };
  const sortObj = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

// GET /api/products/:id
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug description');
  if (!product) throw new ApiError(404, 'Product not found.');
  res.json({ success: true, data: product });
});

// POST /api/products (Admin)
export const createProduct = asyncHandler(async (req, res) => {
  const { name, sku, description, category, price, quantity, lowStockThreshold, imageUrl, isActive } =
    req.body;

  if (!name || !description || !category || price === undefined) {
    throw new ApiError(400, 'Name, description, category, and price are required.');
  }

  const catExists = await Category.findById(category);
  if (!catExists) throw new ApiError(400, 'Selected category does not exist.');

  let image = { url: '', publicId: '' };
  if (req.file) {
    image = await saveProductImage(req.file, req);
  } else if (imageUrl && imageUrl.trim()) {
    image = { url: imageUrl.trim(), publicId: '' };
  }

  const product = await Product.create({
    name: name.trim(),
    sku: sku ? sku.trim().toUpperCase() : undefined,
    description: description.trim(),
    category,
    price: Number(price),
    quantity: Number(quantity ?? 0),
    lowStockThreshold: Number(lowStockThreshold ?? 10),
    image,
    isActive: isActive === undefined ? true : isActive === 'true' || isActive === true,
  });

  await product.populate('category', 'name slug');

  res.status(201).json({
    success: true,
    message: 'Product added successfully.',
    data: product,
  });
});

// PUT /api/products/:id (Admin)
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found.');

  const { name, sku, description, category, price, quantity, lowStockThreshold, imageUrl, isActive } =
    req.body;

  if (category !== undefined) {
    const catExists = await Category.findById(category);
    if (!catExists) throw new ApiError(400, 'Selected category does not exist.');
    product.category = category;
  }
  if (name !== undefined) product.name = name.trim();
  if (sku !== undefined && sku.trim()) product.sku = sku.trim().toUpperCase();
  if (description !== undefined) product.description = description.trim();
  if (price !== undefined) product.price = Number(price);
  if (quantity !== undefined) product.quantity = Number(quantity);
  if (lowStockThreshold !== undefined) product.lowStockThreshold = Number(lowStockThreshold);
  if (isActive !== undefined) product.isActive = isActive === 'true' || isActive === true;

  if (req.file) {
    await removeProductImage(product.image);
    product.image = await saveProductImage(req.file, req);
  } else if (imageUrl !== undefined && imageUrl.trim() !== product.image?.url) {
    if (product.image?.publicId) {
      await removeProductImage(product.image);
    }
    product.image = { url: imageUrl.trim(), publicId: '' };
  }

  await product.save();
  await product.populate('category', 'name slug');

  res.json({
    success: true,
    message: 'Product updated successfully.',
    data: product,
  });
});

// DELETE /api/products/:id (Admin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found.');

  await removeProductImage(product.image);
  await product.deleteOne();

  res.json({ success: true, message: 'Product deleted successfully.' });
});
