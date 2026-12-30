import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';

// GET /api/categories
export const getCategories = asyncHandler(async (req, res) => {
  const { search = '', activeOnly = 'false' } = req.query;
  const filter = {};
  if (activeOnly === 'true') filter.isActive = true;
  if (search.trim()) {
    filter.name = { $regex: search.trim(), $options: 'i' };
  }

  const categories = await Category.find(filter).sort({ name: 1 }).lean();

  const counts = await Product.aggregate([
    { $group: { _id: '$category', productCount: { $sum: 1 }, totalStock: { $sum: '$quantity' } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c]));

  const data = categories.map((cat) => {
    const stat = countMap.get(String(cat._id));
    return {
      ...cat,
      productCount: stat ? stat.productCount : 0,
      totalStock: stat ? stat.totalStock : 0,
    };
  });

  res.json({ success: true, data });
});

// GET /api/categories/:id
export const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found.');
  const productCount = await Product.countDocuments({ category: category._id });
  res.json({ success: true, data: { ...category.toObject(), productCount } });
});

// POST /api/categories (Admin)
export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, isActive } = req.body;
  if (!name || !name.trim()) {
    throw new ApiError(400, 'Category name is required.');
  }

  const category = await Category.create({
    name: name.trim(),
    description: (description || '').trim(),
    isActive: typeof isActive === 'boolean' ? isActive : true,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    data: { ...category.toObject(), productCount: 0, totalStock: 0 },
  });
});

// PUT /api/categories/:id (Admin)
export const updateCategory = asyncHandler(async (req, res) => {
  const { name, description, isActive } = req.body;
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found.');

  if (name !== undefined) {
    if (!name.trim()) throw new ApiError(400, 'Category name cannot be empty.');
    category.name = name.trim();
  }
  if (description !== undefined) category.description = description.trim();
  if (typeof isActive === 'boolean') category.isActive = isActive;

  await category.save();
  const productCount = await Product.countDocuments({ category: category._id });

  res.json({
    success: true,
    message: 'Category updated successfully.',
    data: { ...category.toObject(), productCount },
  });
});

// DELETE /api/categories/:id (Admin)
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found.');

  const linkedProducts = await Product.countDocuments({ category: category._id });
  if (linkedProducts > 0) {
    throw new ApiError(
      400,
      `Cannot delete "${category.name}" because ${linkedProducts} product(s) belong to it. Reassign or delete those products first.`
    );
  }

  await category.deleteOne();
  res.json({ success: true, message: 'Category deleted successfully.' });
});
