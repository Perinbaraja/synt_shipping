import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Save, Trash2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  AttachmentEntry,
  AttachmentsPanel,
  HistoryAuditPanel,
  filesToAttachmentEntries,
} from '../../components/sales/DetailSubTabs';
import { useTabStore } from '../../stores/useTabStore';
import { useToastStore } from '../../stores/useToastStore';
import { MASTER_OPTIONS } from './salesMockData';
import { ContractRate, ContractRecord } from './salesTypes';
import { useContracts, useSaveContract } from './useSalesQueries';

const contractSchema = z
  .object({
    transactionType: z.enum(['SELLING', 'BUYING']),
    contractRef: z.string().trim().min(1, 'Contract Ref is required'),
    applicableTo: z.string().min(1, 'Applicable To is required'),
    internalCompany: z.string().trim().min(1, 'Internal Company is required'),
    extCompany: z.string().trim().min(1, 'External Company is required'),
    shipmentType: z.string().min(1, 'Shipment Type is required'),
    fromDate: z.string().min(1, 'From Date is required'),
    toDate: z.string().min(1, 'To Date is required'),
    status: z.string(),
    remarks: z.string(),
    notes: z.string(),
  })
  .refine((d) => !d.fromDate || !d.toDate || d.fromDate <= d.toDate, {
    message: 'From Date must be on or before To Date',
    path: ['toDate'],
  });

type ContractFormValues = z.infer<typeof contractSchema>;

interface ContractDetailProps {
  tabId: string;
  contractId?: string;
}

type SubTabKey = 'CONTRACT RATES' | 'ATTACHMENT' | 'HISTORY';

export const ContractDetail: React.FC<ContractDetailProps> = ({
  tabId,
  contractId,
}) => {
  const { data: contracts = [] } = useContracts();
  const saveMutation = useSaveContract();
  const setTabDirty = useTabStore((s) => s.setTabDirty);
  const showToast = useToastStore((s) => s.showToast);

  const existing = contracts.find((c) => c.id === contractId);

  const [activeSubTab, setActiveSubTab] = useState<SubTabKey>('CONTRACT RATES');
  const [rates, setRates] = useState<ContractRate[]>(existing?.rates ?? []);
  const [attachments, setAttachments] = useState<AttachmentEntry[]>(
    existing?.attachments ?? []
  );
  const [hasSubChanges, setHasSubChanges] = useState(false);
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [newRateDesc, setNewRateDesc] = useState('');
  const [newRateUnit, setNewRateUnit] = useState('PER CNTR');
  const [newRateAmount, setNewRateAmount] = useState('0');
  const [newRateCurrency, setNewRateCurrency] = useState('USD');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ContractFormValues>({
    resolver: zodResolver(contractSchema),
    defaultValues: {
      transactionType: existing?.transactionType ?? 'SELLING',
      contractRef:
        existing?.contractRef ??
        `CTR/26-27/${Math.floor(1000 + Math.random() * 9000)}`,
      applicableTo: existing?.applicableTo ?? 'Shipper',
      internalCompany:
        existing?.internalCompany ?? 'SJA GLOBAL LOGISTICS PARK PVT LTD',
      extCompany: existing?.extCompany ?? '',
      shipmentType: existing?.shipmentType ?? 'EXP SEA FCL',
      fromDate: existing?.fromDate ?? new Date().toISOString().slice(0, 10),
      toDate: existing?.toDate ?? new Date().toISOString().slice(0, 10),
      status: existing?.status ?? 'DRAFT',
      remarks: existing?.remarks ?? '',
      notes: existing?.notes ?? '',
    },
  });

  useEffect(() => {
    if (existing) {
      reset(existing);
      setRates(existing.rates);
      setAttachments(existing.attachments);
      setHasSubChanges(false);
    }
  }, [existing, reset]);

  const canSave = isDirty || hasSubChanges;

  useEffect(() => {
    setTabDirty(tabId, canSave);
  }, [canSave, tabId, setTabDirty]);

  const onSubmit = async (values: ContractFormValues): Promise<void> => {
    if (!canSave) return;
    const payload: ContractRecord = {
      id: existing?.id ?? `ctr-${Date.now()}`,
      ...values,
      origin: existing?.origin ?? 'INMAA',
      destination: existing?.destination ?? 'DEHAM',
      rates,
      attachments,
      history: existing?.history ?? [],
    };
    await saveMutation.mutateAsync(payload);
    setHasSubChanges(false);
    setTabDirty(tabId, false);
    showToast(`Contract "${payload.contractRef}" has been saved successfully.`);

    if (!existing) {
      reset({
        transactionType: 'SELLING',
        contractRef: `CTR/26-27/${Math.floor(1000 + Math.random() * 9000)}`,
        applicableTo: 'Shipper',
        internalCompany: 'SJA GLOBAL LOGISTICS PARK PVT LTD',
        extCompany: '',
        shipmentType: 'EXP SEA FCL',
        fromDate: new Date().toISOString().slice(0, 10),
        toDate: new Date().toISOString().slice(0, 10),
        status: 'DRAFT',
        remarks: '',
        notes: '',
      });
      setRates([]);
      setAttachments([]);
      setActiveSubTab('CONTRACT RATES');
    } else {
      reset(values);
    }
  };

  const handleAddRate = (e: React.FormEvent): void => {
    e.preventDefault();
    const numericRate = Number(newRateAmount);
    if (!newRateDesc.trim() || Number.isNaN(numericRate) || numericRate < 0) {
      showToast('Enter a valid charge description and positive rate.', 'error');
      return;
    }
    setHasSubChanges(true);
    setRates((prev) => [
      ...prev,
      {
        id: `cr-${Date.now()}`,
        chargeDescription: newRateDesc.trim().toUpperCase(),
        unit: newRateUnit,
        rate: numericRate,
        currency: newRateCurrency,
      },
    ]);
    setNewRateDesc('');
    setNewRateAmount('0');
    setRateModalOpen(false);
    showToast('Tariff rate added to contract.');
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-center justify-between bg-[var(--skin-banner)] px-4 py-2.5 text-white">
        <h2 className="text-xs font-bold tracking-wider">CONTRACT</h2>
        <span className="rounded bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
          {existing ? existing.contractRef : 'NEW CONTRACT'}
        </span>
      </div>

      {/* 11-Field Header Form */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            TRANSACTION TYPE
          </label>
          <select
            {...register('transactionType')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="SELLING">SELLING</option>
            <option value="BUYING">BUYING</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            CONTRACT REF <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register('contractRef')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
          {errors.contractRef ? (
            <p className="mt-1 text-[11px] text-red-600">
              {errors.contractRef.message}
            </p>
          ) : null}
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            APPLICABLE TO
          </label>
          <select
            {...register('applicableTo')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            {MASTER_OPTIONS.applicableTo.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            INTERNAL COMPANY <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register('internalCompany')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            EXT COMPANY <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register('extCompany')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
          {errors.extCompany ? (
            <p className="mt-1 text-[11px] text-red-600">
              {errors.extCompany.message}
            </p>
          ) : null}
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            SHIPMENT TYPE
          </label>
          <select
            {...register('shipmentType')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            {MASTER_OPTIONS.shipmentTypes.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            FROM DATE
          </label>
          <input
            type="date"
            {...register('fromDate')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            TO DATE
          </label>
          <input
            type="date"
            {...register('toDate')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
          {errors.toDate ? (
            <p className="mt-1 text-[11px] text-red-600">
              {errors.toDate.message}
            </p>
          ) : null}
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            STATUS
          </label>
          <select
            {...register('status')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            {MASTER_OPTIONS.statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            REMARKS
          </label>
          <input
            type="text"
            {...register('remarks')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-4">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            NOTES
          </label>
          <textarea
            rows={2}
            {...register('notes')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-100 px-4 pt-2">
        {(['CONTRACT RATES', 'ATTACHMENT', 'HISTORY'] as SubTabKey[]).map(
          (tabKey) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => setActiveSubTab(tabKey)}
              className={`rounded-t-lg px-4 py-2 text-xs font-bold ${
                activeSubTab === tabKey
                  ? 'bg-white text-[var(--skin-banner)] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tabKey}
            </button>
          )
        )}
      </div>

      <div className="p-4">
        {activeSubTab === 'CONTRACT RATES' ? (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase text-[var(--skin-banner)]">
                Contract Tariff Rates
              </h3>
              <button
                type="button"
                onClick={() => setRateModalOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--skin-banner)] px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                ADD
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[var(--skin-banner)] text-[11px] text-white">
                    <th className="px-3 py-2">SL NO</th>
                    <th className="px-3 py-2">CHARGE DESCRIPTION</th>
                    <th className="px-3 py-2">UNIT</th>
                    <th className="px-3 py-2">RATE</th>
                    <th className="px-3 py-2">CURRENCY</th>
                    <th className="px-3 py-2">VIEW</th>
                    <th className="px-3 py-2">DELETE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rates.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-3 py-6 text-center text-slate-400"
                      >
                        No tariff rates added yet.
                      </td>
                    </tr>
                  ) : (
                    rates.map((r, idx) => (
                      <tr key={r.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2 font-semibold">{idx + 1}</td>
                        <td className="px-3 py-2 font-medium">
                          {r.chargeDescription}
                        </td>
                        <td className="px-3 py-2">{r.unit}</td>
                        <td className="px-3 py-2 font-bold">
                          {r.rate.toFixed(2)}
                        </td>
                        <td className="px-3 py-2">{r.currency}</td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() =>
                              showToast(
                                `${r.chargeDescription}: ${r.currency} ${r.rate}`,
                                'info'
                              )
                            }
                            className="rounded bg-[var(--skin-banner)] px-2.5 py-1 text-[10px] font-bold text-white"
                          >
                            VIEW
                          </button>
                        </td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() => {
                              setHasSubChanges(true);
                              setRates((prev) =>
                                prev.filter((item) => item.id !== r.id)
                              );
                            }}
                            className="rounded p-1 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {activeSubTab === 'ATTACHMENT' ? (
          <AttachmentsPanel
            attachments={attachments}
            onAdd={(files) => {
              void filesToAttachmentEntries(files).then((added) => {
                setHasSubChanges(true);
                setAttachments((prev) => [...added, ...prev]);
              });
            }}
            onDelete={(id) => {
              setHasSubChanges(true);
              setAttachments((prev) => prev.filter((a) => a.id !== id));
            }}
          />
        ) : null}

        {activeSubTab === 'HISTORY' ? (
          <HistoryAuditPanel entries={existing?.history ?? []} />
        ) : null}
      </div>

      <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-4 py-3">
        <button
          type="submit"
          disabled={saveMutation.isPending || !canSave}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--skin-banner)] px-4 py-1.5 text-xs font-bold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          {saveMutation.isPending ? 'SAVING...' : 'SAVE'}
        </button>
      </div>

      {rateModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between rounded-t-2xl bg-[var(--skin-banner)] px-4 py-3 text-white">
              <span className="text-xs font-bold">ADD CONTRACT RATE</span>
              <button
                type="button"
                onClick={() => setRateModalOpen(false)}
                className="rounded p-1 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 p-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                  CHARGE DESCRIPTION *
                </label>
                <input
                  type="text"
                  value={newRateDesc}
                  onChange={(e) => setNewRateDesc(e.target.value)}
                  placeholder="e.g. OCEAN FREIGHT 40HC"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    UNIT
                  </label>
                  <select
                    value={newRateUnit}
                    onChange={(e) => setNewRateUnit(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs"
                  >
                    {MASTER_OPTIONS.units.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    RATE
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={newRateAmount}
                    onChange={(e) => setNewRateAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    CURRENCY
                  </label>
                  <select
                    value={newRateCurrency}
                    onChange={(e) => setNewRateCurrency(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs"
                  >
                    {MASTER_OPTIONS.currencies.map((cur) => (
                      <option key={cur} value={cur}>
                        {cur}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRateModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddRate}
                  className="rounded-lg bg-[var(--skin-banner)] px-4 py-1.5 text-xs font-bold text-white"
                >
                  Add Rate
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </form>
  );
};
