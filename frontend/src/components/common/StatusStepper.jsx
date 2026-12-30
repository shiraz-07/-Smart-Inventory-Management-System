import { Check, Clock, PackageCheck, Truck, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'Pending', label: 'Pending', icon: Clock },
  { key: 'Processing', label: 'Processing', icon: PackageCheck },
  { key: 'Shipped', label: 'Shipped', icon: Truck },
  { key: 'Delivered', label: 'Delivered', icon: Check },
];

export function StatusStepper({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800">
        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
        <div>
          <p className="text-sm font-bold">Order Cancelled</p>
          <p className="text-xs text-rose-600">This order was cancelled and inventory has been restored.</p>
        </div>
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {STEPS.map((step, idx) => {
        const Icon = step.icon;
        const done = idx < currentIdx;
        const active = idx === currentIdx;

        return (
          <div key={step.key} className="relative flex flex-col items-center text-center">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition ${
                done
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : active
                  ? 'border-brand-600 bg-brand-600 text-white ring-4 ring-brand-100'
                  : 'border-slate-200 bg-white text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <p
              className={`mt-2 text-xs font-semibold ${
                active ? 'text-brand-700' : done ? 'text-emerald-700' : 'text-slate-400'
              }`}
            >
              {step.label}
            </p>
            {idx < STEPS.length - 1 && (
              <div
                className={`absolute left-[calc(50%+24px)] top-5 hidden h-0.5 w-[calc(100%-48px)] sm:block ${
                  idx < currentIdx ? 'bg-emerald-500' : 'bg-slate-200'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
