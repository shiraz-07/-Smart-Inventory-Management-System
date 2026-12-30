import { Link } from 'react-router-dom';
import { Boxes, Mail, ShieldCheck, Truck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Boxes className="h-4 w-4 text-brand-400" />
              </div>
              <span className="text-base font-extrabold text-slate-900">
                Smart<span className="text-brand-600">Stock</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-slate-500">
              Centralized MERN inventory and order management platform with real-time stock tracking and automated SMTP email notifications.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="mb-3 font-bold text-slate-900">Platform</h4>
              <ul className="space-y-2 text-slate-500">
                <li><Link to="/products" className="hover:text-brand-600">Browse Products</Link></li>
                <li><Link to="/cart" className="hover:text-brand-600">Shopping Cart</Link></li>
                <li><Link to="/orders" className="hover:text-brand-600">Track Orders</Link></li>
                <li><Link to="/profile" className="hover:text-brand-600">Account Profile</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 font-bold text-slate-900">Account</h4>
              <ul className="space-y-2 text-slate-500">
                <li><Link to="/login" className="hover:text-brand-600">Sign In</Link></li>
                <li><Link to="/register" className="hover:text-brand-600">Create Account</Link></li>
                <li><Link to="/forgot-password" className="hover:text-brand-600">Reset Password</Link></li>
                <li><Link to="/admin" className="hover:text-brand-600">Admin Portal</Link></li>
              </ul>
            </div>
          </div>

          <div className="space-y-3 text-sm text-slate-600">
            <h4 className="font-bold text-slate-900">Why SmartStock</h4>
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-brand-600" />
              <span>Real-time stock validation &amp; order tracking</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-brand-600" />
              <span>Automated SMTP email alerts via Nodemailer</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              <span>JWT &amp; bcrypt role-based security</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} SmartStock Inventory &amp; Order Management System.</p>
          <p>Built with MongoDB, Express, React &amp; Node.js</p>
        </div>
      </div>
    </footer>
  );
}
