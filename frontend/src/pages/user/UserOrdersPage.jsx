import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import api from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Spinner';
import { EmptyState } from '../../components/common/EmptyState';
import {
  formatCurrency,
  formatDate,
  ORDER_STATUS_LIST,
  ORDER_STATUS_TONES,
} from '../../utils/format';

export function UserOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url = statusFilter ? `/orders/my?status=${encodeURIComponent(statusFilter)}` : '/orders/my';
    api
      .get(url)
      .then((res) => setOrders(res.data.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Order History</h1>
          <p className="mt-1 text-sm text-slate-500">
            View all your past and active orders along with real-time delivery status.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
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

      {loading ? (
        <PageLoader label="Loading your orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title={statusFilter ? `No ${statusFilter} orders` : 'No orders yet'}
          description="Once you place an order, you can track its progress here."
          action={
            <Link to="/products" className="btn-primary">
              Start Shopping
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="card block p-5 transition hover:border-brand-300 hover:shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm font-bold text-slate-900">
                    {order.orderNumber}
                  </span>
                  <Badge tone={ORDER_STATUS_TONES[order.status]}>{order.status}</Badge>
                </div>
                <div className="text-right">
                  <span className="tabular-nums text-lg font-extrabold text-brand-600">
                    {formatCurrency(order.totalAmount)}
                  </span>
                  <p className="text-xs text-slate-400">Placed {formatDate(order.createdAt)}</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                <p className="truncate">
                  {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                </p>
                <span className="shrink-0 text-xs font-semibold text-brand-600">
                  Track Order &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
