import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { Badge } from '../common/Badge';
import { FALLBACK_IMAGE, formatCurrency, getStockBadge } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

export function ProductCard({ product }) {
  const { addToCart } = useCart();
  const toast = useToast();
  const stock = getStockBadge(product);
  const outOfStock = product.quantity <= 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (outOfStock) return;
    addToCart(product, 1);
    toast.success(`Added "${product.name}" to cart`);
  };

  return (
    <Link
      to={`/products/${product._id}`}
      className="card group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={product.image?.url || FALLBACK_IMAGE}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute left-3 top-3">
          <Badge tone={stock.tone}>{stock.label}</Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-600">
            {product.category?.name || 'General'}
          </span>
          <span className="font-mono text-[11px] text-slate-400">{product.sku}</span>
        </div>

        <h3 className="line-clamp-2 text-sm font-bold text-slate-900 transition group-hover:text-brand-700">
          {product.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {product.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="tabular-nums text-lg font-extrabold text-slate-900">
            {formatCurrency(product.price)}
          </span>
          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {outOfStock ? 'Unavailable' : 'Add'}
          </button>
        </div>
      </div>
    </Link>
  );
}
