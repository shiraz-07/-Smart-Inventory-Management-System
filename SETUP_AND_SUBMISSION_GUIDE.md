# SmartStock — Complete Setup, Configuration & Submission Guide

Yeh file aap ko step-by-step batati hai ke **Smart Inventory & Order Management System** ko local PC par kaise start karna hai, `.env` mein kya changes karni hain, GitHub aur Vercel par kaise deploy karna hai, aur final submission mein kya bhejna hai.

---

## 1. Prerequisites (Pehle Se Kya Install Hona Chahiye)
- **Node.js** (v18 ya latest) — check: `node -v`
- **npm** — check: `npm -v`
- **MongoDB** (local service running, ya **MongoDB Atlas** free cloud account)
- **Git** — check: `git --version`
- **Gmail Account** (2-Step Verification ke saath, SMTP App Password ke liye)
- **GitHub Account** (repository push karne ke liye)
- **Vercel Account** (live deployment ke liye)

---

## 2. Project Setup & Local Run Karne Ka Tarika

Project folder: `C:\Users\asp\Desktop\smart-inventory-system`

### Step A: Dependencies Install Karein
*(Agar pehle se installed hain to yeh step skip kar sakte hain)*
```powershell
cd C:\Users\asp\Desktop\smart-inventory-system
npm run install:all
```

### Step B: `.env` File Check / Update Karein
File location: `backend/.env`

**Abhi local testing ke liye yeh already set hai:**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/smartstock_inventory
JWT_SECRET=smart_inventory_dev_jwt_secret_key_2026_change_in_prod
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**Real Emails (SMTP) bhejne ke liye aap ko yeh lines update karni hain:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=aapki-email@gmail.com
SMTP_PASS=16-letter-app-password
EMAIL_FROM="SmartStock Inventory <aapki-email@gmail.com>"
```

#### Gmail App Password Kaise Banayein?
1. Google Account open karein → **Security** tab par jayein.
2. **2-Step Verification** ko **ON** karein.
3. Search bar mein **App passwords** likhein aur open karein.
4. App name dein (e.g. `SmartStock`) aur **Create** par click karein.
5. 16-letter password copy karein (spaces hata kar) aur `SMTP_PASS` mein paste karein.
6. Normal Gmail password **use na karein** (wo kaam nahi karta).

*(Note: Agar SMTP blank chhor dein to bhi app crash nahi hoti — verification/reset links aur order emails backend terminal console mein print hote hain.)*

**Optional — Cloudinary (Product Image Uploads ke liye):**
- Local PC par zaroori **nahi** hai (images `backend/uploads/` mein save hoti hain).
- **Vercel live deployment** par permanent images ke liye [cloudinary.com](https://cloudinary.com) par free account banayein aur Dashboard se yeh 3 values copy karke add karein:
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Step C: Database Mein Demo Data Seed Karein
*(Local DB mein already seeded hai; agar dubara fresh seed chahiye to chalayein)*
```powershell
cd C:\Users\asp\Desktop\smart-inventory-system
npm run seed
```

### Step D: Project Start Karein (2 Alag Terminals)

**Terminal 1 — Backend API (`http://localhost:5000`):**
```powershell
cd C:\Users\asp\Desktop\smart-inventory-system
npm run dev:backend
```

**Terminal 2 — React Frontend (`http://localhost:5173`):**
```powershell
cd C:\Users\asp\Desktop\smart-inventory-system
npm run dev:frontend
```

Browser mein open karein: **http://localhost:5173**

### Demo Login Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@smartstock.com` | `AdminPassword123!` |
| **Customer** | `customer@smartstock.com` | `UserPassword123!` |

*(Login page par **Admin Demo** aur **Customer Demo** buttons bhi hain.)*

---

## 3. Git Config & GitHub Par Push Karne Ka Tarika

### Step A: Apna Git Name aur Email Set Karein (Optional but Recommended)
```powershell
git config --global user.name "Aap Ka Naam"
git config --global user.email "aapki-email@gmail.com"
```

### Step B: GitHub Repository Banayein
1. [github.com](https://github.com) par login karein.
2. **New repository** click karein (e.g., `smart-inventory-system`).
3. **Public** select karein.
4. "Initialize with README" ko **uncheck** rakhein (blank repo banayein).

### Step C: Code Push Karein
```powershell
cd C:\Users\asp\Desktop\smart-inventory-system
git status
git add .
git commit -m "Update docs and configuration"
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO-NAME>.git
git branch -M main
git push -u origin main
```

> **Security Note:** `backend/.env` aur `node_modules/` `.gitignore` mein hain, is liye aap ke passwords/secrets GitHub par upload **nahi** honge.

---

## 4. MongoDB Atlas Setup (Live Deployment Ke Liye)

1. [mongodb.com/atlas](https://www.mongodb.com/atlas) par free account banayein.
2. Ek **Free (M0) Cluster** create karein.
3. **Database Access** → Add New Database User (username aur strong password note karein).
4. **Network Access** → Add IP Address → **Allow Access From Anywhere (`0.0.0.0/0`)** select karein.
5. **Database** → **Connect** → **Drivers (Node.js)** → connection string copy karein:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/smartstock_inventory?retryWrites=true&w=majority
   ```
   *(Yad rakhein `<password>` replace karein aur DB name `/smartstock_inventory` lagayein.)*

### Atlas DB Mein Demo Data Seed Karna (Ek Dafa)
PowerShell mein temporarily `MONGODB_URI` set karke seed chalayein (taake aap ka local `.env` kharab na ho):
```powershell
cd C:\Users\asp\Desktop\smart-inventory-system\backend
$env:MONGODB_URI="mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/smartstock_inventory?retryWrites=true&w=majority"
npm run seed
Remove-Item Env:MONGODB_URI
```

---

## 5. Vercel Par Live Deploy Karne Ka Tarika

Yeh project already Vercel ke liye configured hai (`vercel.json` + `api/index.js`).

1. [vercel.com](https://vercel.com) par GitHub account se login karein.
2. **Add New… → Project** → apni `smart-inventory-system` GitHub repository **Import** karein.
3. **Build Settings** default rehne dein (`vercel.json` automatically frontend build aur `/api/*` routing handle kar lega).
4. **Environment Variables** section mein yeh saare variables add karein:

| Name | Value |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Aap ka MongoDB **Atlas** URI |
| `JWT_SECRET` | Koi lambi random secret key (32+ characters) |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | Pehle temporary URL dein, deploy ke baad apna real Vercel URL (`https://your-app.vercel.app`) update karein (end mein `/` na ho) |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_SECURE` | `false` |
| `SMTP_USER` | Aap ki Gmail |
| `SMTP_PASS` | 16-letter Gmail App Password |
| `EMAIL_FROM` | `SmartStock Inventory <aapki-email@gmail.com>` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name *(recommended)* |
| `CLOUDINARY_API_KEY` | Cloudinary API key *(recommended)* |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret *(recommended)* |

5. **Deploy** click karein!
6. Deploy hone ke baad milne wala live URL (e.g. `https://smartstock-xyz.vercel.app`) copy karke Vercel **Environment Variables** mein `CLIENT_URL` update karein aur **Redeploy** karein (taake verification aur password reset email links live URL par jayein).

---

## 6. Deployment Ke Baad Testing Checklist

Live Vercel URL open karke yeh sab test karein:
- [ ] **Health Check:** `https://your-app.vercel.app/api/health` mein `"status": "ok"` aur `"smtpConfigured": true` aa raha hai.
- [ ] **User Signup + Verification Email:** Naya account banayein → inbox check karein → verification link click karein → confirmation email aaye.
- [ ] **Forgot Password + Reset Email:** Forgot password request karein → reset link se password badlein → password-changed alert email aaye.
- [ ] **Product Browsing:** Catalog search, category filter, aur product detail page kaam kar raha hai (saari images show ho rahi hain).
- [ ] **Order Placement:** Cart mein items add karein, quantity badhayein/ghatayein, checkout karein → order confirmation email aaye.
- [ ] **Admin Login & Dashboard:** `admin@smartstock.com` se login karke stats, charts, recent orders, low stock alerts check karein.
- [ ] **Admin CRUD:** Category create/update/delete, Product add/edit/delete (image upload ke saath).
- [ ] **Order Status Update:** Order status `Processing` / `Shipped` / `Delivered` / `Cancelled` update karein → customer ko email jaye.
- [ ] **User Management:** Users list, user details, activate/deactivate toggle kaam kar raha hai.

---

## 7. Final Submission Mein Kya Submit Karna Hai

Neeche wala template bhar kar apna assignment submit karein:

```text
Project Name: Smart Inventory & Order Management System (SmartStock)

1. GitHub Repository URL:
   https://github.com/<YOUR-USERNAME>/<YOUR-REPO-NAME>

2. Live Deployed Application URL (Vercel):
   https://<YOUR-PROJECT>.vercel.app

3. Admin Panel Credentials:
   Email:    admin@smartstock.com
   Password: AdminPassword123!

4. User / Customer Panel Credentials:
   Email:    customer@smartstock.com
   Password: UserPassword123!
```

> **Deadline Note:** Guidelines mein submission deadline **21-Dec-2026** likhi hui hai — agar aap late submit kar rahe hain to instructor se confirmation zaroor le lein.
