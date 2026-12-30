import { User } from '../models/User.js';
import { Order } from '../models/Order.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';
import { sendPasswordChangedEmail } from '../services/emailService.js';

// GET /api/users/profile (Authenticated User)
export const getProfile = asyncHandler(async (req, res) => {
  const [orderCount, spentAgg] = await Promise.all([
    Order.countDocuments({ user: req.user._id }),
    Order.aggregate([
      { $match: { user: req.user._id, status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalSpent: { $sum: '$totalAmount' } } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      user: req.user.toSafeObject(),
      stats: {
        orderCount,
        totalSpent: spentAgg[0]?.totalSpent || 0,
      },
    },
  });
});

// PUT /api/users/profile (Authenticated User)
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found.');

  if (name !== undefined) {
    if (!name.trim()) throw new ApiError(400, 'Name cannot be empty.');
    user.name = name.trim();
  }
  if (phone !== undefined) user.phone = phone.trim();
  if (address && typeof address === 'object') {
    user.address = {
      street: (address.street ?? user.address?.street ?? '').trim(),
      city: (address.city ?? user.address?.city ?? '').trim(),
      state: (address.state ?? user.address?.state ?? '').trim(),
      postalCode: (address.postalCode ?? user.address?.postalCode ?? '').trim(),
      country: (address.country ?? user.address?.country ?? '').trim(),
    };
  }

  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: user.toSafeObject() },
  });
});

// PUT /api/users/change-password (Authenticated User)
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current password and new password are required.');
  }
  if (newPassword.length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters long.');
  }

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  await sendPasswordChangedEmail(user);

  res.json({
    success: true,
    message: 'Password changed successfully. A confirmation email has been sent.',
  });
});

// GET /api/users/dashboard (Authenticated User)
export const getUserDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [recentOrders, statusAgg, totalSpentAgg] = await Promise.all([
    Order.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
    Order.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { user: userId, status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
  ]);

  const counts = statusAgg.reduce((acc, row) => {
    acc[row._id] = row.count;
    return acc;
  }, {});

  const totalOrders = Object.values(counts).reduce((sum, n) => sum + n, 0);

  res.json({
    success: true,
    data: {
      totalOrders,
      pendingOrders: counts.Pending || 0,
      activeOrders: (counts.Processing || 0) + (counts.Shipped || 0),
      deliveredOrders: counts.Delivered || 0,
      cancelledOrders: counts.Cancelled || 0,
      totalSpent: Number((totalSpentAgg[0]?.total || 0).toFixed(2)),
      recentOrders,
    },
  });
});
