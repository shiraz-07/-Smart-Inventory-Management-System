import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, CreditCard, Clock } from 'lucide-react';
import api from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Spinner';
import { StatusStepper } from '../../components/common/StatusStepper';
import {
  FALLBACK_IMAGE,
  formatCurrency,
  formatDateTime,
  ORDER_STATUS_TONES,
} from '../../utils/format';

export function UserOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data.data))
      .catch((err) => setError(err.userMessage || 'Order not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader label="Loading order details..." />;

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Order not found</h2>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link to="/orders" className="btn-primary mt-6">
          Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/orders"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Order History
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-mono text-2xl font-extrabold text-slate-900">
              {order.orderNumber}
            </h1>
            <Badge tone={ORDER_STATUS_TONES[order.status]}>{order.status}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Order Total</p>
          <p className="tabular-nums text-2xl font-extrabold text-brand-600">
            {formatCurrency(order.totalAmount)}
          </p>
        </div>
      </div>

      {/* Progress Stepper */}
      <div className="card mb-6 p-6">
        <StatusStepper status={order.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-6 lg:col-span-8">
          <div className="card overflow-hidden">
            <div className="border-b border-slate-100 px-6 py-4">
              <h2 className="font-bold text-slate-900">Items Ordered</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 px-6 py-4">
                  <img
                    src={item.image || FALLBACK_IMAGE}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="h-16 w-16 shrink-0 rounded-lg border border-slate-100 bg-slate-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="font-mono text-xs text-slate-400">
                      {item.sku} &bull; {item.quantity} &times; {formatCurrency(item.price)}
                    </p>
                  </div>
                  <p className="tabular-nums text-sm font-bold text-slate-900">
                    {formatCurrency(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>
            <div className="space-y-2 border-t border-slate-100 bg-slate-50 px-6 py-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium">{formatCurrency(order.subtotalAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="tabular-nums font-medium">{formatCurrency(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax</span>
                <span className="tabular-nums font-medium">{formatCurrency(order.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                <span>Grand Total</span>
                <span className="tabular-nums text-brand-600">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="card p-6">
            <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
              <Clock className="h-4 w-4 text-brand-600" />
              Status Timeline
            </h2>
            <ol className="space-y-4 border-l-2 border-slate-200 pl-5">
              {[...(order.statusHistory || [])].reverse().map((h, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-600 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={ORDER_STATUS_TONES[h.status]}>{h.status}</Badge>
                    <span className="text-xs text-slate-400">{formatDateTime(h.updatedAt)}</span>
                  </div>
                  {h.note && <p className="mt-1 text-sm text-slate-600">{h.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Sidebar Details */}
        <div className="space-y-5 lg:col-span-4">
          <div className="card p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <MapPin className="h-4 w-4 text-brand-600" />
              Shipping Address
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="text-slate-900">{order.shippingAddress.fullName}</strong>
              <br />
              {order.shippingAddress.phone}
              <br />
              {order.shippingAddress.street}
              <br />
              {order.shippingAddress.city}
              {order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ''}{' '}
              {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.country}
            </p>
          </div>

          <div className="card p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <CreditCard className="h-4 w-4 text-brand-600" />
              Payment &amp; Notes
            </h3>
            <p className="text-sm text-slate-600">
              Method: <strong className="text-slate-900">{order.paymentMethod}</strong>
            </p>
            {order.notes && (
              <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                {order.notes}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
