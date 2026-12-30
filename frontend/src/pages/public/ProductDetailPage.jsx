import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingCart, Package, ShieldCheck, Truck } from 'lucide-react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Spinner';
import { FALLBACK_IMAGE, formatCurrency, getStockBadge } from '../../utils/format';

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data.data))
      .catch((err) => setError(err.userMessage || 'Product not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader label="Loading product details..." />;

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Product not found</h2>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link to="/products" className="btn-primary mt-6">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const stock = getStockBadge(product);
  const outOfStock = product.quantity <= 0;

  const handleAddToCart = () => {
    addToCart(product, qty);
    toast.success(`Added ${qty} × "${product.name}" to your cart`);
  };

  const handleBuyNow = () => {
    addToCart(product, qty);
    navigate('/cart');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/products"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Catalog
      </Link>

      <div className="card grid grid-cols-1 gap-8 overflow-hidden p-5 sm:p-8 lg:grid-cols-12">
        {/* Image */}
        <div className="lg:col-span-6">
          <div className="aspect-square overflow-hidden rounded-xl border border-slate-100 bg-slate-100">
            <img
              src={product.image?.url || FALLBACK_IMAGE}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="indigo">{product.category?.name || 'General'}</Badge>
            <Badge tone={stock.tone}>{stock.label}</Badge>
            <span className="ml-auto font-mono text-xs text-slate-400">SKU: {product.sku}</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
            {product.name}
          </h1>

          <p className="mt-4 tabular-nums text-3xl font-extrabold text-brand-600">
            {formatCurrency(product.price)}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-slate-600">{product.description}</p>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <label className="label-text">Quantity</label>
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                <button
                  type="button"
                  disabled={outOfStock || qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[44px] text-center text-sm font-bold tabular-nums">
                  {outOfStock ? 0 : qty}
                </span>
                <button
                  type="button"
                  disabled={outOfStock || qty >= product.quantity}
                  onClick={() => setQty((q) => Math.min(product.quantity, q + 1))}
                  className="px-3 py-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <span className="text-xs font-medium text-slate-500">
                {outOfStock
                  ? 'Currently unavailable for order'
                  : `${product.quantity} units available in warehouse`}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="btn-primary py-3"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="btn-secondary py-3"
              >
                Buy Now
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-brand-600" />
              <span>Free shipping over $250</span>
            </div>
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-brand-600" />
              <span>Tracked fulfillment</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              <span>Instant email receipt</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
