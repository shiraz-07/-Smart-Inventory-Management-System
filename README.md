# SmartStock — Smart Inventory & Order Management System

A full-stack **MERN** web application (MongoDB, Express.js, React.js, Node.js) that enables organizations to manage products, monitor inventory levels, process customer orders, manage registered users, and deliver automated **SMTP email notifications** via Nodemailer.

---

## Key Features

### Admin Panel (`/admin`)
- **Analytics Dashboard**: Live KPIs (Total Revenue, Registered Users, Total Products, Total Orders), Pending/Completed/Cancelled breakdowns, 6-month Sales Revenue area chart, Order Status distribution bar chart, Recent Orders, and Low Stock Alerts.
- **Product Management (CRUD)**: Add, edit, delete, search, and filter products by category or stock status. Supports **Multer/Cloudinary** image uploads (with automatic local disk fallback when Cloudinary keys are empty) and direct image URLs.
- **Category Management (CRUD)**: Create, update, and safely delete categories with live product counts and total unit totals.
- **Order Management**: Search/filter all customer orders, inspect itemized order details & shipping address, update order status (`Pending` → `Processing` → `Shipped` → `Delivered` / `Cancelled`), and view complete status history. Cancelling an order automatically restores inventory quantities.
- **User Management**: View registered users with order counts and total spend, inspect individual user details & order history, activate/deactivate accounts, and safely delete accounts.

### User Panel
- **Registration & Email Verification**: Sign up with name, email, and password; receive an account verification email link and confirmation email upon verification.
- **Authentication & Password Recovery**: JWT-secured login/logout, Forgot Password reset link, Reset Password flow, and security notification emails on password changes.
- **Product Browsing**: Live catalog grid with search (by name/description/SKU), category filters, stock filters, sorting, and dedicated product detail pages.
- **Shopping Cart & Checkout**: Add/remove items, adjust quantities (capped by available stock), and place orders with server-side stock validation & atomic stock deduction.
- **Order History & Tracking**: Visual order progress stepper, itemized breakdown, status timeline, and shipping details.
- **Profile Management**: Update name, phone, shipping address, and change password.

### SMTP Email Integration (Nodemailer)
All 6 lifecycle emails are implemented with responsive HTML templates:

| Event | Email Sent |
| :--- | :--- |
| User Signup | Account verification link |
| Email Verification | Verification confirmation |
| Forgot Password | Password reset link (30-min expiry) |
| Password Reset / Change | Security notification confirming password update |
| Order Placement | Itemized order confirmation & shipping summary |
| Order Status Update | Order progress notification with status badge & note |

> **Development Fallback:** When `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` are left empty in `backend/.env`, email previews and verification/reset links are safely printed to the backend console without breaking app flows.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Database | MongoDB + Mongoose |
| Backend | Node.js + Express.js |
| Frontend | React.js (Vite) + React Router + Tailwind CSS + Recharts |
| Authentication | JWT (`jsonwebtoken`) + `bcryptjs` |
| Email | Nodemailer (SMTP) |
| Image Uploads | Multer + Cloudinary (local disk fallback) |
| HTTP Client | Axios |

---

## Demo Credentials (After Seeding)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@smartstock.com` | `AdminPassword123!` |
| **Customer** | `customer@smartstock.com` | `UserPassword123!` |

---

## Local Installation & Setup

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas connection string)

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and update values as needed:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/smartstock_inventory
JWT_SECRET=your_long_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# SMTP (e.g., Gmail App Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM="SmartStock Inventory <your-email@gmail.com>"

# Optional Cloudinary (leave blank for local /uploads storage)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### 4. Seed Demo Data
```bash
npm run seed
```

### 5. Run the Application
In two terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — React Frontend (http://localhost:5173)
npm run dev:frontend
```

---

## Deploying to Vercel

This repository includes `vercel.json` and `api/index.js` so the **React frontend** and **Express serverless API** can be deployed together directly to Vercel:

1. Push this project to your GitHub repository.
2. Import the repository into **Vercel**.
3. Add all backend environment variables (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `SMTP_*`, `EMAIL_FROM`, and optionally `CLOUDINARY_*`) in **Vercel → Project Settings → Environment Variables**.
   - Use **MongoDB Atlas** for `MONGODB_URI` (ensure Network Access allows `0.0.0.0/0`).
   - Configure **Cloudinary** for persistent product image uploads in serverless production.
   - Set `CLIENT_URL` to your deployed Vercel URL (e.g., `https://your-app.vercel.app`).
4. Deploy! All `/api/*` requests route to `api/index.js` and all other routes serve the React SPA from `frontend/dist`.

---

## Main API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health, SMTP & storage status |
| `POST` | `/api/auth/register` | Public | Register user & send verification email |
| `GET` | `/api/auth/verify-email` | Public | Verify email token |
| `POST` | `/api/auth/login` | Public | Authenticate & receive JWT |
| `POST` | `/api/auth/forgot-password` | Public | Send password reset link |
| `POST` | `/api/auth/reset-password` | Public | Reset password with token |
| `GET` | `/api/products` | Public | List/search/filter/sort products |
| `POST/PUT/DELETE` | `/api/products[/:id]` | Admin | Manage products & images |
| `GET` | `/api/categories` | Public | List categories with counts |
| `POST/PUT/DELETE` | `/api/categories[/:id]` | Admin | Manage categories |
| `POST` | `/api/orders` | User | Place order & send confirmation email |
| `GET` | `/api/orders/my` | User | Current user's order history |
| `GET` | `/api/orders` | Admin | List all orders |
| `PATCH` | `/api/orders/:id/status` | Admin | Update order status & send email |
| `GET/PUT` | `/api/users/profile` | User | View/update personal details |
| `PUT` | `/api/users/change-password` | User | Change password & send alert |
| `GET` | `/api/admin/dashboard` | Admin | Sales stats & dashboard metrics |
| `GET/PATCH/DELETE` | `/api/admin/users[/:id]` | Admin | Manage registered users |

---

## Project Structure

```
smart-inventory-system/
├── api/index.js            # Vercel serverless Express entry
├── backend/
│   └── src/
│       ├── config/         # db.js, env.js, cloudinary.js
│       ├── models/         # User, Category, Product, Order
│       ├── middleware/     # auth, upload (Multer), errorHandler
│       ├── services/       # emailService (Nodemailer), uploadService
│       ├── controllers/    # REST route handlers
│       ├── routes/         # Express route modules
│       ├── utils/          # generateToken, seed.js
│       ├── app.js          # Express app configuration
│       └── server.js       # Local HTTP server entry
├── frontend/
│   └── src/
│       ├── api/            # Axios instance with JWT interceptor
│       ├── context/        # Auth, Cart, Toast providers
│       ├── components/     # Layout, common UI, ProductCard
│       ├── pages/          # Public, Auth, User, Admin pages
│       └── utils/          # Formatters & constants
├── vercel.json
└── README.md
```
