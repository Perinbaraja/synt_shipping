import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastVariant, useToastStore } from '../../stores/useToastStore';

const VARIANT_STYLES: Record<
  ToastVariant,
  {
    title: string;
    accentBar: string;
    iconWrap: string;
    iconColor: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  success: {
    title: 'Success',
    accentBar: 'bg-emerald-500',
    iconWrap: 'bg-emerald-50 ring-1 ring-emerald-200/70',
    iconColor: 'text-emerald-600',
    Icon: CheckCircle2,
  },
  error: {
    title: 'Error',
    accentBar: 'bg-rose-500',
    iconWrap: 'bg-rose-50 ring-1 ring-rose-200/70',
    iconColor: 'text-rose-600',
    Icon: AlertCircle,
  },
  info: {
    title: 'Notice',
    accentBar: 'bg-sky-500',
    iconWrap: 'bg-sky-50 ring-1 ring-sky-200/70',
    iconColor: 'text-sky-600',
    Icon: Info,
  },
};

export const ToastContainer: React.FC = () => {
  const toasts = useToastStore((s) => s.toasts);
  const dismissToast = useToastStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:w-full">
      {toasts.map((toast) => {
        const cfg = VARIANT_STYLES[toast.variant];
        const { Icon } = cfg;

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-xl shadow-slate-900/10 backdrop-blur-md transition-all"
          >
            <span
              className={`absolute bottom-0 left-0 top-0 w-1 ${cfg.accentBar}`}
              aria-hidden="true"
            />
            <div
              className={`ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${cfg.iconWrap}`}
            >
              <Icon className={`h-4 w-4 ${cfg.iconColor}`} />
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
                {cfg.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
