import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadProductImage } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post(
  '/',
  protect,
  authorize('admin'),
  uploadProductImage.single('image'),
  createProduct
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  uploadProductImage.single('image'),
  updateProduct
);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

export default router;
