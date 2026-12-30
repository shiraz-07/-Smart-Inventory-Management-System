export function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStockBadge(product) {
  const qty = Number(product?.quantity ?? 0);
  const threshold = Number(product?.lowStockThreshold ?? 10);
  if (qty <= 0) {
    return { label: 'Out of Stock', tone: 'rose', key: 'out_of_stock' };
  }
  if (qty <= threshold) {
    return { label: `Low Stock (${qty})`, tone: 'amber', key: 'low_stock' };
  }
  return { label: `In Stock (${qty})`, tone: 'emerald', key: 'in_stock' };
}

export const ORDER_STATUS_TONES = {
  Pending: 'amber',
  Processing: 'blue',
  Shipped: 'purple',
  Delivered: 'emerald',
  Cancelled: 'rose',
};

export const ORDER_STATUS_LIST = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
      <rect width="600" height="450" fill="#f1f5f9"/>
      <g fill="none" stroke="#94a3b8" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" transform="translate(240,165)">
        <path d="M60 0 L120 32 L120 88 L60 120 L0 88 L0 32 Z"/>
        <path d="M0 32 L60 64 L120 32"/>
        <path d="M60 64 L60 120"/>
      </g>
    </svg>`
  );
