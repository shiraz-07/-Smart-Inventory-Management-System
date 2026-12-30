import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, CreditCard, Banknote, Building2 } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { Spinner } from '../../components/common/Spinner';
import { formatCurrency } from '../../utils/format';

export function CheckoutPage() {
  const { user } = useAuth();
  const { items, summary, clearCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || 'USA',
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Your cart is empty</h2>
        <p className="mt-2 text-sm text-slate-500">Add products before proceeding to checkout.</p>
        <Link to="/products" className="btn-primary mt-6">
          Browse Catalog
        </Link>
      </div>
    );
  }

  const handleChange = (e) => setShipping({ ...shipping, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shippingAddress: shipping,
        paymentMethod,
        notes,
      };
      const res = await api.post('/orders', payload);
      clearCart();
      toast.success('Order placed! Confirmation email has been sent.');
      navigate(`/orders/${res.data.data._id}`, { replace: true });
    } catch (err) {
      setError(err.userMessage || 'Unable to place order. Please check stock availability.');
    } finally {
      setSubmitting(false);
    }
  };

  const payments = [
    { id: 'COD', label: 'Cash on Delivery', icon: Banknote },
    { id: 'Card', label: 'Credit / Debit Card (Demo)', icon: CreditCard },
    { id: 'Bank Transfer', label: 'Bank Transfer', icon: Building2 },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Checkout</h1>
        <p className="mt-1 text-sm text-slate-500">
          Complete your shipping details to confirm your order.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Shipping Address */}
          <div className="card p-6">
            <h2 className="mb-4 text-lg font-bold text-slate-900">Shipping Information</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name *</label>
                <input name="fullName" required value={shipping.fullName} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Phone Number *</label>
                <input name="phone" required value={shipping.phone} onChange={handleChange} className="input-field" placeholder="+1 (555) 123-4567" />
              </div>
              <div className="sm:col-span-2">
                <label className="label-text">Street Address *</label>
                <input name="street" required value={shipping.street} onChange={handleChange} className="input-field" placeholder="123 Main Street, Apt 4B" />
              </div>
              <div>
                <label className="label-text">City *</label>
                <input name="city" required value={shipping.city} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">State / Province</label>
                <input name="state" value={shipping.state} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Postal Code *</label>
                <input name="postalCode" required value={shipping.postalCode} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Country *</label>
                <input name="country" required value={shipping.country} onChange={handleChange} className="input-field" />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="card p-6">
            <h2 className="mb-4 text-lg font-bold text-slate-900">Payment Method</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {payments.map((p) => {
                const Icon = p.icon;
                const active = paymentMethod === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPaymentMethod(p.id)}
                    className={`flex flex-col items-start gap-2 rounded-xl border-2 p-4 text-left transition ${
                      active
                        ? 'border-brand-600 bg-brand-50/50 text-brand-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${active ? 'text-brand-600' : 'text-slate-400'}`} />
                    <span className="text-xs font-bold">{p.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <label className="label-text">Order Notes (Optional)</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field"
                placeholder="Any delivery instructions or special requests..."
              />
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="card sticky top-24 p-6">
            <h2 className="text-lg font-bold text-slate-900">Order Review</h2>
            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} &times; {formatCurrency(item.price)}
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold text-slate-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd className="tabular-nums font-medium">{formatCurrency(summary.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Shipping</dt>
                <dd className="tabular-nums font-medium">
                  {summary.shipping === 0 ? 'Free' : formatCurrency(summary.shipping)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Tax (5%)</dt>
                <dd className="tabular-nums font-medium">{formatCurrency(summary.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
                <dt>Total</dt>
                <dd className="tabular-nums text-brand-600">{formatCurrency(summary.total)}</dd>
              </div>
            </dl>

            <button type="submit" disabled={submitting} className="btn-primary mt-5 w-full py-3">
              {submitting ? <Spinner size="sm" className="text-white" /> : <Lock className="h-4 w-4" />}
              Place Order
            </button>

            <p className="mt-3 text-center text-[11px] text-slate-400">
              An itemized order confirmation email will be sent to {user?.email}.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
