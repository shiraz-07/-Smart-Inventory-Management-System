import { Order, ORDER_STATUSES } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';
import {
  sendOrderConfirmationEmail,
  sendOrderStatusUpdateEmail,
} from '../services/emailService.js';

// POST /api/orders (Authenticated User)
export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'COD', notes = '' } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Your cart is empty. Add at least one product to place an order.');
  }

  if (
    !shippingAddress ||
    !shippingAddress.fullName ||
    !shippingAddress.phone ||
    !shippingAddress.street ||
    !shippingAddress.city ||
    !shippingAddress.postalCode ||
    !shippingAddress.country
  ) {
    throw new ApiError(400, 'Please complete all required shipping address fields.');
  }

  // Merge duplicate product ids if present
  const qtyByProduct = new Map();
  for (const item of items) {
    const qty = Number(item.quantity);
    if (!item.productId || !Number.isInteger(qty) || qty < 1) {
      throw new ApiError(400, 'Each order item must have a valid product and positive quantity.');
    }
    qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + qty);
  }

  const orderItems = [];
  let subtotalAmount = 0;
  const decremented = [];

  try {
    for (const [productId, requestedQty] of qtyByProduct.entries()) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, isActive: true, quantity: { $gte: requestedQty } },
        { $inc: { quantity: -requestedQty } },
        { new: true }
      );

      if (!updatedProduct) {
        const check = await Product.findById(productId);
        if (!check || !check.isActive) {
          throw new ApiError(404, 'One of the selected products is no longer available.');
        }
        throw new ApiError(
          400,
          `Insufficient stock for "${check.name}". Only ${check.quantity} available.`
        );
      }

      decremented.push({ productId, quantity: requestedQty });
      const subtotal = Number((updatedProduct.price * requestedQty).toFixed(2));
      subtotalAmount += subtotal;

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        sku: updatedProduct.sku,
        image: updatedProduct.image?.url || '',
        price: updatedProduct.price,
        quantity: requestedQty,
        subtotal,
      });
    }

    subtotalAmount = Number(subtotalAmount.toFixed(2));
    const shippingFee = subtotalAmount >= 250 ? 0 : 12;
    const taxAmount = Number((subtotalAmount * 0.05).toFixed(2));
    const totalAmount = Number((subtotalAmount + shippingFee + taxAmount).toFixed(2));

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        street: shippingAddress.street.trim(),
        city: shippingAddress.city.trim(),
        state: (shippingAddress.state || '').trim(),
        postalCode: shippingAddress.postalCode.trim(),
        country: shippingAddress.country.trim(),
      },
      paymentMethod,
      subtotalAmount,
      shippingFee,
      taxAmount,
      totalAmount,
      status: 'Pending',
      notes: (notes || '').trim(),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Order placed by customer.',
          updatedBy: req.user._id,
          updatedAt: new Date(),
        },
      ],
    });

    await sendOrderConfirmationEmail(req.user, order);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! A confirmation email has been sent.',
      data: order,
    });
  } catch (err) {
    // Roll back stock decrements on failure
    for (const d of decremented) {
      await Product.findByIdAndUpdate(d.productId, { $inc: { quantity: d.quantity } });
    }
    throw err;
  }
});

// GET /api/orders/my (Authenticated User)
export const getMyOrders = asyncHandler(async (req, res) => {
  const { status = '' } = req.query;
  const filter = { user: req.user._id };
  if (status && ORDER_STATUSES.includes(status)) {
    filter.status = status;
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

// GET /api/orders/:id (Owner or Admin)
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email phone role')
    .populate('statusHistory.updatedBy', 'name role');

  if (!order) throw new ApiError(404, 'Order not found.');

  const isOwner = String(order.user?._id || order.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to view this order.');
  }

  res.json({ success: true, data: order });
});

// GET /api/orders (Admin — all orders)
export const getAllOrders = asyncHandler(async (req, res) => {
  const { status = '', search = '', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status && ORDER_STATUSES.includes(status)) {
    filter.status = status;
  }

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'shippingAddress.fullName': regex },
      { 'shippingAddress.city': regex },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: orders,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

// PATCH /api/orders/:id/status (Admin)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    throw new ApiError(400, `Invalid status. Allowed values: ${ORDER_STATUSES.join(', ')}.`);
  }

  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) throw new ApiError(404, 'Order not found.');

  const prevStatus = order.status;
  if (prevStatus === status && !note.trim()) {
    return res.json({ success: true, message: 'Order status unchanged.', data: order });
  }

  // Restore inventory when transitioning into Cancelled
  if (status === 'Cancelled' && prevStatus !== 'Cancelled' && !order.stockRestored) {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { quantity: item.quantity } });
    }
    order.stockRestored = true;
  }

  // Re-deduct inventory if reopening a previously Cancelled order
  if (prevStatus === 'Cancelled' && status !== 'Cancelled' && order.stockRestored) {
    for (const item of order.items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, quantity: { $gte: item.quantity } },
        { $inc: { quantity: -item.quantity } }
      );
      if (!updated) {
        throw new ApiError(
          400,
          `Cannot reopen order: insufficient stock remaining for "${item.name}".`
        );
      }
    }
    order.stockRestored = false;
  }

  order.status = status;
  order.statusHistory.push({
    status,
    note: note.trim() || `Order status updated from ${prevStatus} to ${status}.`,
    updatedBy: req.user._id,
    updatedAt: new Date(),
  });

  await order.save();

  if (order.user?.email) {
    await sendOrderStatusUpdateEmail(order.user, order, note.trim());
  }

  res.json({
    success: true,
    message: `Order status updated to ${status}. Customer notified via email.`,
    data: order,
  });
});
