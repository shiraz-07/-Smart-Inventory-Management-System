import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/', authorize('admin'), getAllOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', authorize('admin'), updateOrderStatus);

export default router;
