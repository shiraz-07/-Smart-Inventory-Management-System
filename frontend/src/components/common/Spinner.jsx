import { Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', className = '' }) {
  const dims = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
  }[size];

  return <Loader2 className={`animate-spin text-brand-600 ${dims} ${className}`} />;
}

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 text-slate-500">
      <Spinner size="lg" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
