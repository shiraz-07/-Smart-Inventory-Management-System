import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Package,
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import api from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Spinner';
import { formatCurrency, formatDate, ORDER_STATUS_TONES } from '../../utils/format';

const STATUS_BAR_COLORS = {
  Pending: '#f59e0b',
  Processing: '#3b82f6',
  Shipped: '#8b5cf6',
  Delivered: '#10b981',
  Cancelled: '#f43f5e',
};

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading dashboard metrics..." />;

  const c = data?.counts || {};
  const s = data?.sales || {};

  const kpis = [
    { label: 'Total Revenue', value: formatCurrency(s.totalRevenue), sub: `Avg ${formatCurrency(s.avgOrderValue)} / order`, icon: DollarSign, bg: 'bg-emerald-50 text-emerald-600' },
    { label: 'Registered Users', value: c.totalUsers || 0, sub: `${c.activeUsers || 0} active accounts`, icon: Users, bg: 'bg-brand-50 text-brand-600' },
    { label: 'Total Products', value: c.totalProducts || 0, sub: `${c.totalCategories || 0} categories`, icon: Package, bg: 'bg-sky-50 text-sky-600' },
    { label: 'Total Orders', value: c.totalOrders || 0, sub: `${c.pendingOrders || 0} pending review`, icon: ShoppingBag, bg: 'bg-purple-50 text-purple-600' },
  ];

  const orderSummaryCards = [
    { label: 'Pending', value: c.pendingOrders || 0, icon: Clock, tone: 'text-amber-600 bg-amber-50 border-amber-200' },
    { label: 'Completed', value: c.completedOrders || 0, icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
    { label: 'Cancelled', value: c.cancelledOrders || 0, icon: XCircle, tone: 'text-rose-600 bg-rose-50 border-rose-200' },
    { label: 'Out of Stock', value: c.outOfStockCount || 0, icon: AlertTriangle, tone: 'text-slate-700 bg-slate-100 border-slate-200' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time snapshot of inventory, orders, users, and sales statistics.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/products" className="btn-primary text-xs">
            Manage Inventory
          </Link>
          <Link to="/admin/orders" className="btn-secondary text-xs">
            Process Orders
          </Link>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {k.label}
                </p>
                <p className="mt-1.5 tabular-nums text-2xl font-extrabold text-slate-900">
                  {k.value}
                </p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${k.bg}`}>
                <k.icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-xs font-medium text-slate-500">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Status Breakdown Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {orderSummaryCards.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-3 rounded-xl border p-4 ${item.tone}`}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            <div>
              <p className="tabular-nums text-xl font-extrabold leading-none">{item.value}</p>
              <p className="mt-1 text-xs font-semibold opacity-80">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <TrendingUp className="h-4 w-4 text-brand-600" />
                Sales Revenue (Last 6 Months)
              </h2>
              <p className="text-xs text-slate-500">Excludes cancelled orders</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.salesTrend || []}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), 'Revenue']}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">Orders by Status</h2>
          <p className="mb-4 text-xs text-slate-500">Distribution across fulfillment lifecycle</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.orderBreakdown || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {(data?.orderBreakdown || []).map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_BAR_COLORS[entry.status] || '#4f46e5'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <div className="card overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="font-bold text-slate-900">Recent Orders</h2>
            <Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700">
              All Orders <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.recentOrders || []).map((o) => (
                  <tr key={o._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <Link
                        to={`/admin/orders/${o._id}`}
                        className="font-mono text-xs font-bold text-brand-600 hover:underline"
                      >
                        {o.orderNumber}
                      </Link>
                      <p className="text-[11px] text-slate-400">{formatDate(o.createdAt)}</p>
                    </td>
                    <td className="px-5 py-3 text-xs font-medium text-slate-700">
                      {o.user?.name || o.shippingAddress?.fullName}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-xs font-bold text-slate-900">
                      {formatCurrency(o.totalAmount)}
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={ORDER_STATUS_TONES[o.status]}>{o.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="card overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="flex items-center gap-2 font-bold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Low Stock Alerts
            </h2>
            <Link to="/admin/products" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              Restock &rarr;
            </Link>
          </div>
          {!data?.lowStockProducts?.length ? (
            <p className="px-6 py-10 text-center text-sm text-slate-500">
              All products are sufficiently stocked!
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.lowStockProducts.map((p) => (
                <li key={p._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{p.name}</p>
                    <p className="font-mono text-[11px] text-slate-400">
                      {p.sku} &bull; {p.category?.name}
                    </p>
                  </div>
                  <Badge tone={p.quantity <= 0 ? 'rose' : 'amber'}>
                    {p.quantity <= 0 ? 'Out of Stock' : `${p.quantity} left`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
