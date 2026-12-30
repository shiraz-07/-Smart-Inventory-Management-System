import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, User, MapPin, Send, Clock } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/common/Badge';
import { PageLoader, Spinner } from '../../components/common/Spinner';
import { StatusStepper } from '../../components/common/StatusStepper';
import {
  FALLBACK_IMAGE,
  formatCurrency,
  formatDateTime,
  ORDER_STATUS_LIST,
  ORDER_STATUS_TONES,
} from '../../utils/format';

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('Pending');
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.data);
      setNewStatus(res.data.data.status);
    } catch (err) {
      toast.error(err.userMessage || 'Order not found.');
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const res = await api.patch(`/orders/${id}/status`, {
        status: newStatus,
        note,
      });
      toast.success(res.data.message);
      setNote('');
      loadOrder();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to update status.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <PageLoader label="Loading order details..." />;
  if (!order) return null;

  return (
    <div className="space-y-6">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-mono text-2xl font-extrabold text-slate-900">
              {order.orderNumber}
            </h1>
            <Badge tone={ORDER_STATUS_TONES[order.status]}>{order.status}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Amount</p>
          <p className="tabular-nums text-2xl font-extrabold text-brand-600">
            {formatCurrency(order.totalAmount)}
          </p>
        </div>
      </div>

      <div className="card p-6">
        <StatusStepper status={order.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Items */}
          <div className="card overflow-hidden">
            <div className="border-b border-slate-100 px-6 py-4">
              <h2 className="font-bold text-slate-900">Order Items</h2>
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
                    className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="font-mono text-xs text-slate-400">
                      {item.sku} &bull; {item.quantity} &times; {formatCurrency(item.price)}
                    </p>
                  </div>
                  <span className="tabular-nums text-sm font-bold text-slate-900">
                    {formatCurrency(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 border-t border-slate-100 bg-slate-50 px-6 py-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(order.subtotalAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="tabular-nums">{formatCurrency(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax</span>
                <span className="tabular-nums">{formatCurrency(order.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                <span>Grand Total</span>
                <span className="tabular-nums text-brand-600">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* History Timeline */}
          <div className="card p-6">
            <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
              <Clock className="h-4 w-4 text-brand-600" />
              Order History
            </h2>
            <ol className="space-y-4 border-l-2 border-slate-200 pl-5">
              {[...(order.statusHistory || [])].reverse().map((h, idx) => (
                <li key={idx} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-600 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={ORDER_STATUS_TONES[h.status]}>{h.status}</Badge>
                    <span className="text-xs text-slate-400">{formatDateTime(h.updatedAt)}</span>
                    {h.updatedBy?.name && (
                      <span className="text-xs font-medium text-slate-500">
                        by {h.updatedBy.name}
                      </span>
                    )}
                  </div>
                  {h.note && <p className="mt-1 text-sm text-slate-600">{h.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-5 lg:col-span-4">
          {/* Update Status Form */}
          <form onSubmit={handleUpdateStatus} className="card space-y-4 p-5">
            <h3 className="text-sm font-bold text-slate-900">Update Order Status</h3>
            <div>
              <label className="label-text">New Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="input-field"
              >
                {ORDER_STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Note to Customer (Optional)</label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="input-field"
                placeholder="e.g., Shipped via DHL, tracking #..."
              />
            </div>
            <button type="submit" disabled={updating} className="btn-primary w-full">
              {updating ? <Spinner size="sm" className="text-white" /> : <Send className="h-4 w-4" />}
              Update &amp; Notify Customer
            </button>
            <p className="text-[11px] text-slate-400">
              Cancelling an order automatically restores its item quantities back into inventory.
            </p>
          </form>

          {/* Customer Info */}
          <div className="card p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <User className="h-4 w-4 text-brand-600" />
              Customer Information
            </h3>
            <p className="text-sm font-semibold text-slate-900">{order.user?.name || '—'}</p>
            <p className="text-xs text-slate-500">{order.user?.email || '—'}</p>
            <p className="text-xs text-slate-500">{order.user?.phone || order.shippingAddress?.phone}</p>
          </div>

          {/* Shipping */}
          <div className="card p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <MapPin className="h-4 w-4 text-brand-600" />
              Shipping Address
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="text-slate-900">{order.shippingAddress.fullName}</strong>
              <br />
              {order.shippingAddress.street}
              <br />
              {order.shippingAddress.city}
              {order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ''}{' '}
              {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.country}
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Payment Method: <strong className="text-slate-800">{order.paymentMethod}</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
