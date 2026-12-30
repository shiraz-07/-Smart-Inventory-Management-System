import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PackageCheck, ShieldCheck, MailCheck, BarChart3, Search } from 'lucide-react';
import api from '../../api/axios';
import { ProductCard } from '../../components/product/ProductCard';
import { Spinner } from '../../components/common/Spinner';

export function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/products?activeOnly=true&limit=8'),
      api.get('/categories?activeOnly=true'),
    ])
      .then(([pRes, cRes]) => {
        setProducts(pRes.data.data || []);
        setCategories(cRes.data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-slate-900 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #6366f1 0%, transparent 45%), radial-gradient(circle at 80% 70%, #0ea5e9 0%, transparent 40%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold text-indigo-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live Stock &amp; Automated SMTP Notifications
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
                Smart Inventory &amp;{' '}
                <span className="bg-gradient-to-r from-indigo-300 to-sky-300 bg-clip-text text-transparent">
                  Order Management
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Browse real-time available products, place orders effortlessly, and track every shipment from warehouse to doorstep — backed by a powerful administrator control panel.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/products" className="btn-primary px-6 py-3 text-base">
                  Browse Catalog
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/70 px-6 py-3 text-base font-semibold text-white transition hover:bg-slate-800"
                >
                  Create Account
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: PackageCheck, label: 'Real-Time Stock', desc: 'Instant inventory validation on every order.' },
                  { icon: MailCheck, label: 'SMTP Alerts', desc: 'Email receipts & live status updates.' },
                  { icon: BarChart3, label: 'Sales Analytics', desc: 'Admin revenue charts & low-stock alerts.' },
                  { icon: ShieldCheck, label: 'Role Security', desc: 'JWT auth with bcrypt password hashing.' },
                ].map((f) => (
                  <div
                    key={f.label}
                    className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
                  >
                    <f.icon className="h-6 w-6 text-indigo-300" />
                    <h3 className="mt-3 text-sm font-bold text-white">{f.label}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Shop by Category
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Explore organized inventory collections.
              </p>
            </div>
            <Link to="/products" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              View all &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat._id}`}
                className="card group flex flex-col justify-between p-4 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
              >
                <p className="text-sm font-bold text-slate-900 group-hover:text-brand-700">
                  {cat.name}
                </p>
                <p className="mt-2 text-xs font-medium text-slate-500 tabular-nums">
                  {cat.productCount || 0} {(cat.productCount || 0) === 1 ? 'product' : 'products'}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Featured Inventory
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Updated live from our MongoDB warehouse catalog.
            </p>
          </div>
          <Link to="/products" className="btn-secondary">
            <Search className="h-4 w-4" />
            Explore All Products
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
