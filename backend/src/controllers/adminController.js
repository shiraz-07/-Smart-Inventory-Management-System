import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Order } from '../models/Order.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';

// GET /api/admin/dashboard
export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    activeUsers,
    totalProducts,
    totalCategories,
    lowStockProducts,
    outOfStockCount,
    orderStatusAgg,
    salesAgg,
    recentOrders,
    monthlySalesAgg,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'user', isActive: true }),
    Product.countDocuments(),
    Category.countDocuments(),
    Product.find({ $expr: { $lte: ['$quantity', '$lowStockThreshold'] } })
      .populate('category', 'name')
      .sort({ quantity: 1 })
      .limit(8),
    Product.countDocuments({ quantity: { $lte: 0 } }),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } }]),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          avgOrderValue: { $avg: '$totalAmount' },
          validOrders: { $sum: 1 },
        },
      },
    ]),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(6),
    Order.aggregate([
      {
        $match: {
          status: { $ne: 'Cancelled' },
          createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5)) },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
  ]);

  const statusMap = {
    Pending: 0,
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  };
  let totalOrders = 0;
  for (const row of orderStatusAgg) {
    statusMap[row._id] = row.count;
    totalOrders += row.count;
  }

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const salesTrend = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const match = monthlySalesAgg.find((r) => r._id.year === y && r._id.month === m);
    salesTrend.push({
      label: `${monthNames[m - 1]} ${String(y).slice(-2)}`,
      revenue: Number((match?.revenue || 0).toFixed(2)),
      orders: match?.orders || 0,
    });
  }

  res.json({
    success: true,
    data: {
      counts: {
        totalUsers,
        activeUsers,
        totalProducts,
        totalCategories,
        outOfStockCount,
        totalOrders,
        pendingOrders: statusMap.Pending,
        processingOrders: statusMap.Processing,
        shippedOrders: statusMap.Shipped,
        completedOrders: statusMap.Delivered,
        cancelledOrders: statusMap.Cancelled,
      },
      sales: {
        totalRevenue: Number((salesAgg[0]?.totalRevenue || 0).toFixed(2)),
        avgOrderValue: Number((salesAgg[0]?.avgOrderValue || 0).toFixed(2)),
        validOrders: salesAgg[0]?.validOrders || 0,
      },
      orderBreakdown: Object.entries(statusMap).map(([status, count]) => ({ status, count })),
      salesTrend,
      lowStockProducts,
      recentOrders,
    },
  });
});

// GET /api/admin/users
export const getAllUsers = asyncHandler(async (req, res) => {
  const { search = '', status = '', role = '' } = req.query;
  const filter = {};
  if (role === 'user' || role === 'admin') filter.role = role;
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();

  const orderStats = await Order.aggregate([
    {
      $group: {
        _id: '$user',
        orderCount: { $sum: 1 },
        totalSpent: {
          $sum: { $cond: [{ $ne: ['$status', 'Cancelled'] }, '$totalAmount', 0] },
        },
      },
    },
  ]);
  const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));

  const data = users.map((u) => {
    const st = statsMap.get(String(u._id));
    return {
      ...u,
      orderCount: st ? st.orderCount : 0,
      totalSpent: st ? Number(st.totalSpent.toFixed(2)) : 0,
    };
  });

  res.json({ success: true, data });
});

// GET /api/admin/users/:id
export const getUserDetails = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).lean();
  if (!user) throw new ApiError(404, 'User not found.');

  const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).limit(20);
  const totalSpent = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  res.json({
    success: true,
    data: {
      user,
      orders,
      stats: {
        orderCount: orders.length,
        totalSpent: Number(totalSpent.toFixed(2)),
      },
    },
  });
});

// PATCH /api/admin/users/:id/status
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');

  if (String(user._id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot deactivate your own administrator account.');
  }

  user.isActive = typeof isActive === 'boolean' ? isActive : !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: `User account ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
    data: { user: user.toSafeObject() },
  });
});

// DELETE /api/admin/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');

  if (String(user._id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot delete your own administrator account.');
  }

  if (user.role === 'admin') {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount <= 1) {
      throw new ApiError(400, 'Cannot delete the last remaining administrator account.');
    }
  }

  await user.deleteOne();
  res.json({ success: true, message: 'User account deleted successfully.' });
});
