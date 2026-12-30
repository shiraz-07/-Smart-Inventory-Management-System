import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Spinner';
import {
  formatCurrency,
  formatDate,
  ORDER_STATUS_LIST,
  ORDER_STATUS_TONES,
} from '../../utils/format';

export function AdminOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      const res = await api.get(`/orders?${params.toString()}`);
      setOrders(res.data.data || []);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    const t = setTimeout(loadOrders, 200);
    return () => clearTimeout(t);
  }, [loadOrders]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Order Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Inspect customer orders, update fulfillment status, and send automated email notifications.
        </p>
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer name, or city..."
            className="input-field py-2 pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setStatusFilter('')}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              !statusFilter ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            All
          </button>
          {ORDER_STATUS_LIST.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <PageLoader label="Loading orders..." />
        ) : orders.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-slate-500">
            No orders found matching your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Order #</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900">
                      {o.orderNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {o.user?.name || o.shippingAddress?.fullName}
                      </p>
                      <p className="text-xs text-slate-400">{o.user?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">{formatDate(o.createdAt)}</td>
                    <td className="px-5 py-3.5 text-slate-700 tabular-nums">
                      {o.items.reduce((s, i) => s + i.quantity, 0)}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums font-bold text-slate-900">
                      {formatCurrency(o.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={ORDER_STATUS_TONES[o.status]}>{o.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/admin/orders/${o._id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:text-brand-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Manage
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
