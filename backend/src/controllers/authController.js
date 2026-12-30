import crypto from 'crypto';
import { User } from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';
import {
  sendVerificationEmail,
  sendVerificationConfirmedEmail,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
} from '../services/emailService.js';

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email, and password are required.');
  }
  if (password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters long.');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = hashToken(rawToken);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    phone: (phone || '').trim(),
    role: 'user',
    isVerified: false,
    verificationToken: hashedToken,
    verificationTokenExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const emailResult = await sendVerificationEmail(user, rawToken);

  res.status(201).json({
    success: true,
    message: emailResult.sent
      ? 'Registration successful! Please check your email to verify your account.'
      : 'Registration successful! Verification email has been generated (SMTP fallback logged on server).',
    data: {
      user: user.toSafeObject(),
      emailSimulated: Boolean(emailResult.simulated),
    },
  });
});

// GET /api/auth/verify-email?token=...
export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.query;
  if (!token) {
    throw new ApiError(400, 'Verification token is missing.');
  }

  const hashedToken = hashToken(String(token));
  const user = await User.findOne({
    verificationToken: hashedToken,
    verificationTokenExpires: { $gt: new Date() },
  }).select('+verificationToken +verificationTokenExpires');

  if (!user) {
    throw new ApiError(400, 'Verification link is invalid or has expired.');
  }

  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpires = undefined;
  await user.save();

  await sendVerificationConfirmedEmail(user);

  res.json({
    success: true,
    message: 'Email verified successfully! You can now log in to your account.',
  });
});

// POST /api/auth/resend-verification
export const resendVerification = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    throw new ApiError(400, 'Email address is required.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    // Generic message to prevent email enumeration
    return res.json({
      success: true,
      message: 'If an unverified account matches that email, a verification link has been sent.',
    });
  }

  if (user.isVerified) {
    return res.json({
      success: true,
      message: 'This email address is already verified. Please log in.',
    });
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.verificationToken = hashToken(rawToken);
  user.verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  await sendVerificationEmail(user, rawToken);

  res.json({
    success: true,
    message: 'A new verification link has been sent to your email address.',
  });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact an administrator.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = generateToken(user);

  res.json({
    success: true,
    message: 'Logged in successfully.',
    data: {
      token,
      user: user.toSafeObject(),
    },
  });
});

// POST /api/auth/logout
export const logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: { user: req.user.toSafeObject() },
  });
});

// POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    throw new ApiError(400, 'Please enter your email address.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (user && user.isActive) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = hashToken(rawToken);
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    await user.save();

    await sendPasswordResetEmail(user, rawToken);
  }

  res.json({
    success: true,
    message: 'If an account with that email exists, a password reset link has been sent.',
  });
});

// POST /api/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) {
    throw new ApiError(400, 'Reset token and new password are required.');
  }
  if (password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters long.');
  }

  const hashedToken = hashToken(String(token));
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires +password');

  if (!user) {
    throw new ApiError(400, 'Password reset link is invalid or has expired.');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  await sendPasswordChangedEmail(user);

  res.json({
    success: true,
    message: 'Your password has been reset successfully. You can now log in.',
  });
});
