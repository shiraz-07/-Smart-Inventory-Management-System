import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle2, DollarSign, ArrowRight, ShoppingBag, User } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Spinner';
import { formatCurrency, formatDate, ORDER_STATUS_TONES } from '../../utils/format';

export function UserDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/users/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading your dashboard..." />;

  const stats = [
    { label: 'Total Orders', value: data?.totalOrders || 0, icon: Package, tone: 'bg-brand-50 text-brand-600' },
    { label: 'Pending Orders', value: data?.pendingOrders || 0, icon: Clock, tone: 'bg-amber-50 text-amber-600' },
    { label: 'Delivered', value: data?.deliveredOrders || 0, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600' },
    { label: 'Total Spent', value: formatCurrency(data?.totalSpent || 0), icon: DollarSign, tone: 'bg-slate-100 text-slate-700' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
            Track your orders, manage deliveries, and update your profile.
            {user?.isVerified ? (
              <Badge tone="emerald">Verified Account</Badge>
            ) : (
              <Badge tone="amber">Email Unverified</Badge>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/products" className="btn-primary">
            <ShoppingBag className="h-4 w-4" />
            Shop Inventory
          </Link>
          <Link to="/profile" className="btn-secondary">
            <User className="h-4 w-4" />
            Edit Profile
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {s.label}
              </p>
              <p className="mt-1.5 tabular-nums text-2xl font-extrabold text-slate-900">
                {s.value}
              </p>
            </div>
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${s.tone}`}>
              <s.icon className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
          <Link to="/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {!data?.recentOrders?.length ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-slate-500">You haven&apos;t placed any orders yet.</p>
            <Link to="/products" className="btn-primary mt-4">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-semibold">Order #</th>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">Items</th>
                  <th className="px-6 py-3 font-semibold">Total</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900">
                      {order.orderNumber}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{formatDate(order.createdAt)}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                      {order.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 tabular-nums font-bold text-slate-900">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <Badge tone={ORDER_STATUS_TONES[order.status]}>{order.status}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <Link
                        to={`/orders/${order._id}`}
                        className="whitespace-nowrap text-xs font-semibold text-brand-600 hover:text-brand-700"
                      >
                        View Details &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
