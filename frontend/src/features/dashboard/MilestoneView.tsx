import React from 'react';
import {
  Anchor,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Package,
  Ship,
  Truck,
} from 'lucide-react';
import { useThemeStore } from '../../stores/useThemeStore';

const MILESTONE_STAGES = [
  {
    stage: 'Enquiry & Quotation',
    description: 'Lead capture, rate quoting, approvals & finalization',
    icon: FileText,
    color: 'text-blue-600 bg-blue-50 ring-blue-100',
  },
  {
    stage: 'Booking & Liner Confirmation',
    description: 'Shipment booking, liner allocation & trans-shipment details',
    icon: ClipboardCheck,
    color: 'text-indigo-600 bg-indigo-50 ring-indigo-100',
  },
  {
    stage: 'Container Movement',
    description: 'Pre-booking, factory stuffing, CFS & terminal gate-in',
    icon: Truck,
    color: 'text-amber-600 bg-amber-50 ring-amber-100',
  },
  {
    stage: 'Customs & Documentation',
    description: 'Checklist creation, filing, assessment & clearance',
    icon: Package,
    color: 'text-purple-600 bg-purple-50 ring-purple-100',
  },
  {
    stage: 'HBL / MBL & Vessel Onboard',
    description: 'Draft approval, BL release, vessel sailing & tracking',
    icon: Ship,
    color: 'text-cyan-600 bg-cyan-50 ring-cyan-100',
  },
  {
    stage: 'Arrival & Billing Settlement',
    description: 'Port discharge, delivery order & accounts settlement',
    icon: Anchor,
    color: 'text-emerald-600 bg-emerald-50 ring-emerald-100',
  },
];

export const MilestoneView: React.FC = () => {
  const financialYear = useThemeStore((s) => s.financialYear);

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Shipment Lifecycle Milestones
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            End-to-end operational pipeline overview for FY {financialYear}
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-700">
          6 Core Stages
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MILESTONE_STAGES.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.stage}
              className="group flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 transition-all hover:border-slate-300 hover:bg-white hover:shadow-md"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${item.color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Stage {idx + 1}
                  </span>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                </div>
                <h3 className="mt-0.5 text-xs font-bold text-slate-900">
                  {item.stage}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
