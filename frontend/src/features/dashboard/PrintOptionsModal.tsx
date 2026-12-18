import React, { useState } from 'react';
import { Printer, X } from 'lucide-react';

export type PrintCurrencyOption = 'INR' | 'USD' | 'BOTH';

interface PrintOptionsModalProps {
  isOpen: boolean;
  quotationNo?: string;
  onClose: () => void;
}

export const PrintOptionsModal: React.FC<PrintOptionsModalProps> = ({
  isOpen,
  quotationNo,
  onClose,
}) => {
  const [currency, setCurrency] = useState<PrintCurrencyOption>('INR');
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between rounded-t-lg bg-[var(--skin-banner)] px-4 py-3 text-white">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Printer className="h-4 w-4" />
            <span>PRINT OPTIONS</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close print options"
            className="rounded p-1 hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {quotationNo ? (
            <p className="text-xs font-semibold text-gray-600">
              Quotation: <span className="text-gray-900">{quotationNo}</span>
            </p>
          ) : null}

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase text-gray-700">
              Select Currency Format
            </p>
            {(['INR', 'USD', 'BOTH'] as PrintCurrencyOption[]).map((opt) => (
              <label
                key={opt}
                className="flex cursor-pointer items-center gap-2.5 rounded border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-800 hover:bg-slate-50"
              >
                <input
                  type="radio"
                  name="printCurrency"
                  value={opt}
                  checked={currency === opt}
                  onChange={() => setCurrency(opt)}
                  className="h-3.5 w-3.5 text-[var(--skin-banner)]"
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>

          {previewNotice ? (
            <p className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              {previewNotice}
            </p>
          ) : null}
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-200 bg-gray-50 px-4 py-3 rounded-b-lg">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100"
          >
            CLOSE
          </button>
          <button
            type="button"
            onClick={() =>
              setPreviewNotice(
                `Prepared ${currency} quotation preview for ${quotationNo ?? 'selected record'}.`
              )
            }
            className="rounded bg-[var(--skin-banner)] px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90"
          >
            PREVIEW
          </button>
        </div>
      </div>
    </div>
  );
};
