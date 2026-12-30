import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (!env.hasSmtp) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatMoney(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

function emailLayout({ title, preheader, bodyHtml, ctaLabel, ctaUrl }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preheader || title)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(15,23,42,0.06);">
          <tr>
            <td style="background:#0f172a;padding:24px 32px;">
              <div style="font-size:20px;font-weight:700;color:#ffffff;letter-spacing:-0.02em;">
                <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#6366f1;margin-right:8px;vertical-align:middle;"></span>
                SmartStock
              </div>
              <div style="font-size:12px;color:#94a3b8;margin-top:4px;">Smart Inventory &amp; Order Management System</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 16px;font-size:22px;font-weight:700;color:#0f172a;letter-spacing:-0.02em;">${escapeHtml(title)}</h1>
              <div style="font-size:15px;line-height:1.65;color:#334155;">
                ${bodyHtml}
              </div>
              ${
                ctaLabel && ctaUrl
                  ? `<div style="margin:28px 0 8px;">
                      <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 24px;border-radius:8px;">
                        ${escapeHtml(ctaLabel)}
                      </a>
                    </div>
                    <p style="font-size:12px;color:#64748b;margin:12px 0 0;word-break:break-all;">
                      If the button doesn't work, copy and paste this link:<br/>
                      <a href="${escapeHtml(ctaUrl)}" style="color:#4f46e5;">${escapeHtml(ctaUrl)}</a>
                    </p>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="background:#f8fafc;padding:20px 32px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
              This is an automated message from SmartStock Inventory &amp; Order Management System. Please do not reply directly to this email.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendEmail({ to, subject, html, text, event }) {
  const tx = getTransporter();
  if (!tx) {
    console.log(`\n[SMTP Fallback - ${event}]`);
    console.log(`  To:      ${to}`);
    console.log(`  Subject: ${subject}`);
    if (text) console.log(`  Preview: ${text}`);
    console.log('  (Set SMTP_HOST, SMTP_USER, SMTP_PASS in backend/.env to deliver real emails)\n');
    return { sent: false, simulated: true };
  }

  try {
    const info = await tx.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text: text || subject,
      html,
    });
    console.log(`[SMTP Sent - ${event}] To: ${to} | MessageId: ${info.messageId}`);
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error(`[SMTP Error - ${event}] Failed to send email to ${to}:`, err.message);
    return { sent: false, error: err.message };
  }
}

// 1. User Signup — Account Verification Link
export async function sendVerificationEmail(user, token) {
  const verifyUrl = `${env.clientUrl}/verify-email?token=${encodeURIComponent(token)}`;
  const html = emailLayout({
    title: 'Verify Your Email Address',
    preheader: 'Welcome to SmartStock! Please verify your email to activate your account.',
    bodyHtml: `
      <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(user.name)}</strong>,</p>
      <p style="margin:0 0 12px;">Thank you for creating an account with SmartStock. Please verify your email address to confirm your registration and get full access to your dashboard and order notifications.</p>
      <p style="margin:0;color:#64748b;font-size:13px;">This verification link will expire in 24 hours.</p>
    `,
    ctaLabel: 'Verify Email Address',
    ctaUrl: verifyUrl,
  });

  return sendEmail({
    to: user.email,
    subject: 'Verify your SmartStock account',
    html,
    text: `Welcome ${user.name}! Verify your email here: ${verifyUrl}`,
    event: 'USER_SIGNUP_VERIFICATION',
  });
}

// 2. Email Verification — Confirmation Email
export async function sendVerificationConfirmedEmail(user) {
  const loginUrl = `${env.clientUrl}/login`;
  const html = emailLayout({
    title: 'Email Verified Successfully',
    preheader: 'Your SmartStock account is now verified and active.',
    bodyHtml: `
      <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(user.name)}</strong>,</p>
      <p style="margin:0 0 12px;">Great news! Your email address (<strong>${escapeHtml(user.email)}</strong>) has been successfully verified.</p>
      <p style="margin:0;">You can now browse our live inventory, place orders, track deliveries, and manage your profile anytime.</p>
    `,
    ctaLabel: 'Go to Dashboard',
    ctaUrl: loginUrl,
  });

  return sendEmail({
    to: user.email,
    subject: 'Your SmartStock email is verified!',
    html,
    text: `Hi ${user.name}, your email address has been verified successfully.`,
    event: 'EMAIL_VERIFIED_CONFIRMATION',
  });
}

// 3. Forgot Password — Password Reset Link
export async function sendPasswordResetEmail(user, token) {
  const resetUrl = `${env.clientUrl}/reset-password?token=${encodeURIComponent(token)}`;
  const html = emailLayout({
    title: 'Reset Your Password',
    preheader: 'Use this link to reset your SmartStock account password.',
    bodyHtml: `
      <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(user.name)}</strong>,</p>
      <p style="margin:0 0 12px;">We received a request to reset the password for your SmartStock account. Click the button below to choose a new password.</p>
      <p style="margin:0;color:#64748b;font-size:13px;">This link will expire in 30 minutes. If you did not request a password reset, you can safely ignore this email.</p>
    `,
    ctaLabel: 'Reset Password',
    ctaUrl: resetUrl,
  });

  return sendEmail({
    to: user.email,
    subject: 'SmartStock password reset request',
    html,
    text: `Reset your password here (expires in 30 minutes): ${resetUrl}`,
    event: 'FORGOT_PASSWORD',
  });
}

// 4. Password Reset / Changed — Security Notification
export async function sendPasswordChangedEmail(user) {
  const loginUrl = `${env.clientUrl}/login`;
  const html = emailLayout({
    title: 'Your Password Was Changed',
    preheader: 'Security alert: your SmartStock password has been updated.',
    bodyHtml: `
      <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(user.name)}</strong>,</p>
      <p style="margin:0 0 12px;">This is a confirmation that the password for your SmartStock account (<strong>${escapeHtml(user.email)}</strong>) was recently changed on ${new Date().toUTCString()}.</p>
      <p style="margin:0;color:#b91c1c;">If you did not make this change, please reset your password immediately or contact our support administrator.</p>
    `,
    ctaLabel: 'Sign In to Account',
    ctaUrl: loginUrl,
  });

  return sendEmail({
    to: user.email,
    subject: 'Security Notice: Your SmartStock password was changed',
    html,
    text: `Hi ${user.name}, your SmartStock password was changed.`,
    event: 'PASSWORD_CHANGED',
  });
}

// 5. Order Placement — Order Confirmation Email
export async function sendOrderConfirmationEmail(user, order) {
  const orderUrl = `${env.clientUrl}/orders/${order._id}`;
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#0f172a;">${escapeHtml(item.name)}</td>
        <td align="center" style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#475569;">${item.quantity}</td>
        <td align="right" style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#0f172a;font-weight:600;">${formatMoney(item.subtotal)}</td>
      </tr>`
    )
    .join('');

  const addr = order.shippingAddress;
  const html = emailLayout({
    title: `Order Confirmed — ${order.orderNumber}`,
    preheader: `Thank you for your order ${order.orderNumber}!`,
    bodyHtml: `
      <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(user.name)}</strong>,</p>
      <p style="margin:0 0 16px;">Thank you for ordering with SmartStock! Your order <strong>${escapeHtml(order.orderNumber)}</strong> has been received and is currently <strong>${escapeHtml(order.status)}</strong>.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin:16px 0;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
        <thead>
          <tr style="background:#f8fafc;">
            <th align="left" style="padding:10px 8px;font-size:12px;color:#64748b;text-transform:uppercase;">Item</th>
            <th align="center" style="padding:10px 8px;font-size:12px;color:#64748b;text-transform:uppercase;">Qty</th>
            <th align="right" style="padding:10px 8px;font-size:12px;color:#64748b;text-transform:uppercase;">Total</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:8px 0 16px;">
        <tr><td style="font-size:13px;color:#64748b;padding:2px 0;">Subtotal</td><td align="right" style="font-size:13px;color:#334155;">${formatMoney(order.subtotalAmount)}</td></tr>
        <tr><td style="font-size:13px;color:#64748b;padding:2px 0;">Shipping</td><td align="right" style="font-size:13px;color:#334155;">${formatMoney(order.shippingFee)}</td></tr>
        <tr><td style="font-size:13px;color:#64748b;padding:2px 0;">Tax</td><td align="right" style="font-size:13px;color:#334155;">${formatMoney(order.taxAmount)}</td></tr>
        <tr><td style="font-size:15px;font-weight:700;color:#0f172a;padding:8px 0 0;border-top:1px solid #e2e8f0;">Grand Total</td><td align="right" style="font-size:15px;font-weight:700;color:#4f46e5;padding:8px 0 0;border-top:1px solid #e2e8f0;">${formatMoney(order.totalAmount)}</td></tr>
      </table>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 16px;font-size:13px;color:#334155;">
        <div style="font-weight:600;margin-bottom:4px;color:#0f172a;">Shipping Address</div>
        ${escapeHtml(addr.fullName)} &bull; ${escapeHtml(addr.phone)}<br/>
        ${escapeHtml(addr.street)}, ${escapeHtml(addr.city)}${addr.state ? `, ${escapeHtml(addr.state)}` : ''} ${escapeHtml(addr.postalCode)}, ${escapeHtml(addr.country)}
      </div>
    `,
    ctaLabel: 'Track Your Order',
    ctaUrl: orderUrl,
  });

  return sendEmail({
    to: user.email,
    subject: `Order Confirmed: ${order.orderNumber}`,
    html,
    text: `Your order ${order.orderNumber} totaling ${formatMoney(order.totalAmount)} has been confirmed.`,
    event: 'ORDER_CONFIRMATION',
  });
}

// 6. Order Status Update — Notify Customer
export async function sendOrderStatusUpdateEmail(user, order, note = '') {
  const orderUrl = `${env.clientUrl}/orders/${order._id}`;
  const statusColors = {
    Pending: '#d97706',
    Processing: '#2563eb',
    Shipped: '#7c3aed',
    Delivered: '#059669',
    Cancelled: '#dc2626',
  };
  const badgeColor = statusColors[order.status] || '#4f46e5';

  const html = emailLayout({
    title: `Order Update — ${order.orderNumber}`,
    preheader: `Your order status is now ${order.status}.`,
    bodyHtml: `
      <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(user.name)}</strong>,</p>
      <p style="margin:0 0 16px;">There is an update on your order <strong>${escapeHtml(order.orderNumber)}</strong>. Its current status is:</p>
      <div style="margin:12px 0 20px;">
        <span style="display:inline-block;background:${badgeColor};color:#ffffff;font-weight:700;font-size:14px;padding:8px 18px;border-radius:999px;">
          ${escapeHtml(order.status)}
        </span>
      </div>
      ${
        note
          ? `<div style="background:#f8fafc;border-left:4px solid ${badgeColor};padding:12px 16px;margin:0 0 16px;font-size:14px;color:#334155;">
              <strong>Note from our team:</strong><br/>${escapeHtml(note)}
            </div>`
          : ''
      }
      <p style="margin:0;font-size:14px;color:#475569;">Order Total: <strong>${formatMoney(order.totalAmount)}</strong></p>
    `,
    ctaLabel: 'View Order Details',
    ctaUrl: orderUrl,
  });

  return sendEmail({
    to: user.email,
    subject: `Order ${order.orderNumber} is now ${order.status}`,
    html,
    text: `Your order ${order.orderNumber} status has been updated to ${order.status}.${note ? ` Note: ${note}` : ''}`,
    event: 'ORDER_STATUS_UPDATE',
  });
}
