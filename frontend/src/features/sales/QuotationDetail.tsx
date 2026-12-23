import React, { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileDown, Plus, Save, Trash2 } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  AttachmentEntry,
  AttachmentsPanel,
  HistoryAuditPanel,
  ProgressUpdateEntry,
  ProgressUpdatesPanel,
  QuickAddModal,
  filesToAttachmentEntries,
} from '../../components/sales/DetailSubTabs';
import { MultiSelectDropdown } from '../../components/ui/MultiSelectDropdown';
import { useTabStore } from '../../stores/useTabStore';
import { useToastStore } from '../../stores/useToastStore';
import {
  optionalEmailSchema,
  optionalLandlineSchema,
  optionalMobileSchema,
} from '../../utils/validation';
import { MASTER_OPTIONS } from './salesMockData';
import { QuotationChargeLine, QuotationRecord } from './salesTypes';
import { useLeads, useQuotations, useSaveQuotation } from './useSalesQueries';

const quotationSchema = z.object({
  customerType: z.enum(['EXISTING COMPANY', 'LEAD COMPANY']),
  company: z.string().trim().min(1, 'Company is required'),
  branch: z.string(),
  contactName: z.string(),
  email: optionalEmailSchema,
  designation: z.string(),
  mobileCountryCode: z.string(),
  mobile: optionalMobileSchema,
  landline: optionalLandlineSchema,
  address: z.string(),
  quotationNo: z.string(),
  quotationDate: z.string(),
  quotationRef: z.string(),
  applicableTo: z.array(z.string()).min(1, 'Select at least one Applicable To'),
  quotationType: z.enum(['NORMAL', 'DETAILED']),
  salesContact: z.string().min(1, 'Sales Contact is required'),
  pricingExecutive: z.string(),
  status: z.string(),
  shipmentType: z.string().min(1, 'Shipment Type is required'),
  placeOfReceipt: z.string(),
  originPort: z.string().trim().min(1, 'Origin Port is required'),
  destinationPort: z.string().trim().min(1, 'Destination Port is required'),
  placeOfDelivery: z.string(),
  noOfPackages: z.coerce.number().min(0),
  packageType: z.string(),
  shipmentTerm: z.string(),
  cargoType: z.string(),
  dgCargo: z.boolean(),
  wtUnit: z.string(),
  netWeight: z.coerce.number().min(0),
  grossWt: z.coerce.number().min(0),
  chargeWt: z.coerce.number().min(0),
  overseasAgent: z.string(),
  partyRef: z.string(),
});

type QuotationFormValues = z.infer<typeof quotationSchema>;

interface QuotationDetailProps {
  tabId: string;
  quotationId?: string;
}

type SubTabKey =
  | 'QUOTATION MAIN'
  | 'PROGRESS UPDATES'
  | 'ATTACHMENTS'
  | 'HISTORY';

export const QuotationDetail: React.FC<QuotationDetailProps> = ({
  tabId,
  quotationId,
}) => {
  const { data: quotations = [] } = useQuotations();
  const { data: leads = [] } = useLeads();
  const saveMutation = useSaveQuotation();
  const setTabDirty = useTabStore((s) => s.setTabDirty);
  const showToast = useToastStore((s) => s.showToast);

  const existing = quotations.find((q) => q.id === quotationId);

  const [activeSubTab, setActiveSubTab] = useState<SubTabKey>('QUOTATION MAIN');
  const [cargoOptions, setCargoOptions] = useState(MASTER_OPTIONS.cargoTypes);
  const [quickAddCargo, setQuickAddCargo] = useState(false);

  const [chargeLines, setChargeLines] = useState<QuotationChargeLine[]>(
    existing?.chargeLines ?? [
      {
        id: `cl-${Date.now()}`,
        chargeDescription: 'OCEAN FREIGHT',
        unit: 'PER CNTR',
        qty: 1,
        currency: 'USD',
        rate: 0,
        taxPercent: 0,
      },
    ]
  );
  const [progressUpdates, setProgressUpdates] = useState<ProgressUpdateEntry[]>(
    existing?.progressUpdates ?? []
  );
  const [attachments, setAttachments] = useState<AttachmentEntry[]>(
    existing?.attachments ?? []
  );
  const [hasSubChanges, setHasSubChanges] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<QuotationFormValues>({
    resolver: zodResolver(quotationSchema),
    defaultValues: {
      customerType: existing?.customerType ?? 'EXISTING COMPANY',
      company: existing?.company ?? '',
      branch: existing?.branch ?? 'CHENNAI HQ',
      contactName: existing?.contactName ?? '',
      email: existing?.email ?? '',
      designation: existing?.designation ?? '',
      mobileCountryCode: existing?.mobileCountryCode ?? '+91',
      mobile: existing?.mobile ?? '',
      landline: existing?.landline ?? '',
      address: existing?.address ?? '',
      quotationNo:
        existing?.quotationNo ??
        `QTN/26-27/${Math.floor(1000 + Math.random() * 9000)}`,
      quotationDate:
        existing?.quotationDate ?? new Date().toISOString().slice(0, 10),
      quotationRef: existing?.quotationRef ?? '',
      applicableTo: existing?.applicableTo ?? ['Shipper'],
      quotationType: existing?.quotationType ?? 'NORMAL',
      salesContact: existing?.salesContact ?? 'RAMSIVA',
      pricingExecutive: existing?.pricingExecutive ?? 'DIVYA N',
      status: existing?.status ?? 'OPEN',
      shipmentType: existing?.shipmentType ?? 'EXP SEA FCL',
      placeOfReceipt: existing?.placeOfReceipt ?? '',
      originPort: existing?.originPort ?? '',
      destinationPort: existing?.destinationPort ?? '',
      placeOfDelivery: existing?.placeOfDelivery ?? '',
      noOfPackages: existing?.noOfPackages ?? 0,
      packageType: existing?.packageType ?? 'PALLETS',
      shipmentTerm: existing?.shipmentTerm ?? 'FOB',
      cargoType: existing?.cargoType ?? 'GENERAL CARGO',
      dgCargo: existing?.dgCargo ?? false,
      wtUnit: existing?.wtUnit ?? 'KGS',
      netWeight: existing?.netWeight ?? 0,
      grossWt: existing?.grossWt ?? 0,
      chargeWt: existing?.chargeWt ?? 0,
      overseasAgent: existing?.overseasAgent ?? '',
      partyRef: existing?.partyRef ?? '',
    },
  });

  useEffect(() => {
    if (existing) {
      reset(existing);
      setChargeLines(existing.chargeLines);
      setProgressUpdates(existing.progressUpdates);
      setAttachments(existing.attachments);
      setHasSubChanges(false);
    }
  }, [existing, reset]);

  const canSave = isDirty || hasSubChanges;

  useEffect(() => {
    setTabDirty(tabId, canSave);
  }, [canSave, tabId, setTabDirty]);

  const totalsByCurrency = useMemo(() => {
    const map: Record<
      string,
      { subtotal: number; tax: number; grandTotal: number }
    > = {};
    for (const line of chargeLines) {
      const base = line.qty * line.rate;
      const tax = (base * line.taxPercent) / 100;
      const prev = map[line.currency] ?? { subtotal: 0, tax: 0, grandTotal: 0 };
      map[line.currency] = {
        subtotal: prev.subtotal + base,
        tax: prev.tax + tax,
        grandTotal: prev.grandTotal + base + tax,
      };
    }
    return map;
  }, [chargeLines]);

  const updateChargeLine = <K extends keyof QuotationChargeLine>(
    id: string,
    key: K,
    val: QuotationChargeLine[K]
  ): void => {
    setHasSubChanges(true);
    setChargeLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, [key]: val } : l))
    );
  };

  const handleCompanySelect = (name: string): void => {
    setValue('company', name, { shouldDirty: true });
    const match = leads.find((l) => l.companyName === name);
    if (match) {
      setValue('address', match.address);
      const primary = match.contacts[0];
      if (primary) {
        setValue('contactName', primary.name);
        setValue('email', primary.email);
        setValue('designation', primary.designation);
        setValue('mobileCountryCode', primary.countryCode);
        setValue('mobile', primary.mobile);
        setValue('landline', primary.phone);
      }
    }
  };

  const onSubmit = async (values: QuotationFormValues): Promise<void> => {
    if (!canSave) return;
    const payload: QuotationRecord = {
      id: existing?.id ?? `qtn-${Date.now()}`,
      ...values,
      financialYear: existing?.financialYear ?? '2026-27',
      chargeLines,
      progressUpdates,
      attachments,
      history: existing?.history ?? [],
    };
    await saveMutation.mutateAsync(payload);
    setHasSubChanges(false);
    setTabDirty(tabId, false);
    showToast(`Quotation "${payload.quotationNo}" has been saved successfully.`);

    if (!existing) {
      reset({
        customerType: 'EXISTING COMPANY',
        company: '',
        branch: 'CHENNAI HQ',
        contactName: '',
        email: '',
        designation: '',
        mobileCountryCode: '+91',
        mobile: '',
        landline: '',
        address: '',
        quotationNo: `QTN/26-27/${Math.floor(1000 + Math.random() * 9000)}`,
        quotationDate: new Date().toISOString().slice(0, 10),
        quotationRef: '',
        applicableTo: ['Shipper'],
        quotationType: 'NORMAL',
        salesContact: 'RAMSIVA',
        pricingExecutive: 'DIVYA N',
        status: 'OPEN',
        shipmentType: 'EXP SEA FCL',
        placeOfReceipt: '',
        originPort: '',
        destinationPort: '',
        placeOfDelivery: '',
        noOfPackages: 0,
        packageType: 'PALLETS',
        shipmentTerm: 'FOB',
        cargoType: 'GENERAL CARGO',
        dgCargo: false,
        wtUnit: 'KGS',
        netWeight: 0,
        grossWt: 0,
        chargeWt: 0,
        overseasAgent: '',
        partyRef: '',
      });
      setChargeLines([
        {
          id: `cl-${Date.now()}`,
          chargeDescription: 'OCEAN FREIGHT',
          unit: 'PER CNTR',
          qty: 1,
          currency: 'USD',
          rate: 0,
          taxPercent: 0,
        },
      ]);
      setProgressUpdates([]);
      setAttachments([]);
      setActiveSubTab('QUOTATION MAIN');
    } else {
      reset(values);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-center justify-between bg-[var(--skin-banner)] px-4 py-2.5 text-white">
        <h2 className="text-xs font-bold tracking-wider">QUOTATION DETAILS</h2>
        <span className="rounded bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
          {existing ? existing.quotationNo : 'NEW QUOTATION'}
        </span>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-100 px-4 pt-2">
        {(
          [
            'QUOTATION MAIN',
            'PROGRESS UPDATES',
            'ATTACHMENTS',
            'HISTORY',
          ] as SubTabKey[]
        ).map((tabKey) => (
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
        ))}
      </div>

      <div className="space-y-4 p-4">
        {activeSubTab === 'QUOTATION MAIN' ? (
          <>
            {/* Customer Details */}
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--skin-banner)]">
                Customer Details
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    CUSTOMER TYPE
                  </label>
                  <select
                    {...register('customerType')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="EXISTING COMPANY">EXISTING COMPANY</option>
                    <option value="LEAD COMPANY">LEAD COMPANY</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    COMPANY <span className="text-red-500">*</span>
                  </label>
                  <select
                    {...register('company')}
                    onChange={(e) => handleCompanySelect(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="">Select company...</option>
                    {leads.map((l) => (
                      <option key={l.id} value={l.companyName}>
                        {l.companyName}
                      </option>
                    ))}
                  </select>
                  {errors.company ? (
                    <p className="mt-1 text-[11px] text-red-600">
                      {errors.company.message}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    BRANCH
                  </label>
                  <input
                    type="text"
                    {...register('branch')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    CONTACT
                  </label>
                  <input
                    type="text"
                    {...register('contactName')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    EMAIL
                  </label>
                  <input
                    type="email"
                    {...register('email')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  {errors.email ? (
                    <p className="mt-1 text-[11px] text-red-600">
                      {errors.email.message}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    DESIGNATION
                  </label>
                  <input
                    type="text"
                    {...register('designation')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    MOBILE
                  </label>
                  <input
                    type="tel"
                    {...register('mobile')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  {errors.mobile ? (
                    <p className="mt-1 text-[11px] text-red-600">
                      {errors.mobile.message}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    LANDLINE
                  </label>
                  <input
                    type="tel"
                    {...register('landline')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  {errors.landline ? (
                    <p className="mt-1 text-[11px] text-red-600">
                      {errors.landline.message}
                    </p>
                  ) : null}
                </div>
                <div className="sm:col-span-2 lg:col-span-4">
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    ADDRESS
                  </label>
                  <input
                    type="text"
                    {...register('address')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Quotation Details */}
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--skin-banner)]">
                Quotation Details
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    QUOTATION NO
                  </label>
                  <input
                    type="text"
                    {...register('quotationNo')}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    QUOTATION DT
                  </label>
                  <input
                    type="date"
                    {...register('quotationDate')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    QUOTATION REF
                  </label>
                  <input
                    type="text"
                    {...register('quotationRef')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <Controller
                  name="applicableTo"
                  control={control}
                  render={({ field }) => (
                    <MultiSelectDropdown
                      label="APPLICABLE TO"
                      required
                      options={MASTER_OPTIONS.applicableTo}
                      value={field.value}
                      onChange={field.onChange}
                      error={errors.applicableTo?.message}
                    />
                  )}
                />
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    QUOTATION TYPE
                  </label>
                  <div className="flex gap-4 pt-1.5 text-xs font-semibold">
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="radio"
                        value="NORMAL"
                        {...register('quotationType')}
                      />
                      NORMAL
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="radio"
                        value="DETAILED"
                        {...register('quotationType')}
                      />
                      DETAILED
                    </label>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    SALES CONTACT <span className="text-red-500">*</span>
                  </label>
                  <select
                    {...register('salesContact')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {MASTER_OPTIONS.salesContacts.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    PRICING EXECUTIVE
                  </label>
                  <select
                    {...register('pricingExecutive')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {MASTER_OPTIONS.pricingExecutives.map((pe) => (
                      <option key={pe} value={pe}>
                        {pe}
                      </option>
                    ))}
                  </select>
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
              </div>
            </div>

            {/* Shipment Details */}
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--skin-banner)]">
                Shipment Details
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    SHIPMENT TYPE <span className="text-red-500">*</span>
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
                    PLACE OF RECEIPT
                  </label>
                  <input
                    type="text"
                    {...register('placeOfReceipt')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    ORIGIN PORT <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    {...register('originPort')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  {errors.originPort ? (
                    <p className="mt-1 text-[11px] text-red-600">
                      {errors.originPort.message}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    DESTINATION PORT <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    {...register('destinationPort')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  {errors.destinationPort ? (
                    <p className="mt-1 text-[11px] text-red-600">
                      {errors.destinationPort.message}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    PLACE OF DELIVERY
                  </label>
                  <input
                    type="text"
                    {...register('placeOfDelivery')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    NO OF PACKAGES
                  </label>
                  <input
                    type="number"
                    {...register('noOfPackages')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    PACKAGE TYPE
                  </label>
                  <select
                    {...register('packageType')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {MASTER_OPTIONS.packageTypes.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    SHIPMENT TERM
                  </label>
                  <select
                    {...register('shipmentTerm')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {MASTER_OPTIONS.incoterms.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    CARGO TYPE
                  </label>
                  <div className="flex gap-1">
                    <select
                      {...register('cargoType')}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {cargoOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setQuickAddCargo(true)}
                      className="rounded-lg bg-[var(--skin-banner)] px-2 text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex items-end pb-1.5">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      {...register('dgCargo')}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    DG CARGO
                  </label>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    WT UNIT
                  </label>
                  <select
                    {...register('wtUnit')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="KGS">KGS</option>
                    <option value="MT">MT</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    NET WEIGHT
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('netWeight')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    GROSS WT
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('grossWt')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    CHARGE WT
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('chargeWt')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    OVERSEAS AGENT
                  </label>
                  <input
                    type="text"
                    {...register('overseasAgent')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    PARTY REF
                  </label>
                  <input
                    type="text"
                    {...register('partyRef')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Charge / Rate Line Items Grid */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--skin-banner)]">
                  Charge / Rate Line Items
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setHasSubChanges(true);
                    setChargeLines((prev) => [
                      ...prev,
                      {
                        id: `cl-${Date.now()}`,
                        chargeDescription: '',
                        unit: 'PER SHPT',
                        qty: 1,
                        currency: 'INR',
                        rate: 0,
                        taxPercent: 18,
                      },
                    ]);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--skin-banner)] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  ADD LINE
                </button>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-[var(--skin-banner)] text-[10px] text-white">
                      <th className="px-2.5 py-2">DEL</th>
                      <th className="px-2.5 py-2">CHARGE DESCRIPTION</th>
                      <th className="px-2.5 py-2">UNIT</th>
                      <th className="px-2.5 py-2">QTY</th>
                      <th className="px-2.5 py-2">CURRENCY</th>
                      <th className="px-2.5 py-2">RATE</th>
                      <th className="px-2.5 py-2">TAX %</th>
                      <th className="px-2.5 py-2 text-right">TOTAL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {chargeLines.map((line) => {
                      const base = line.qty * line.rate;
                      const lineTotal = base + (base * line.taxPercent) / 100;
                      return (
                        <tr key={line.id}>
                          <td className="px-2 py-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setHasSubChanges(true);
                                setChargeLines((prev) =>
                                  prev.filter((x) => x.id !== line.id)
                                );
                              }}
                              className="rounded p-1 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="text"
                              value={line.chargeDescription}
                              onChange={(e) =>
                                updateChargeLine(
                                  line.id,
                                  'chargeDescription',
                                  e.target.value
                                )
                              }
                              className="w-52 rounded border border-slate-300 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <select
                              value={line.unit}
                              onChange={(e) =>
                                updateChargeLine(line.id, 'unit', e.target.value)
                              }
                              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                            >
                              {MASTER_OPTIONS.units.map((u) => (
                                <option key={u} value={u}>
                                  {u}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="number"
                              min={0}
                              value={line.qty}
                              onChange={(e) =>
                                updateChargeLine(
                                  line.id,
                                  'qty',
                                  Number(e.target.value)
                                )
                              }
                              className="w-16 rounded border border-slate-300 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <select
                              value={line.currency}
                              onChange={(e) =>
                                updateChargeLine(
                                  line.id,
                                  'currency',
                                  e.target.value
                                )
                              }
                              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                            >
                              {MASTER_OPTIONS.currencies.map((cur) => (
                                <option key={cur} value={cur}>
                                  {cur}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              value={line.rate}
                              onChange={(e) =>
                                updateChargeLine(
                                  line.id,
                                  'rate',
                                  Number(e.target.value)
                                )
                              }
                              className="w-24 rounded border border-slate-300 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="number"
                              min={0}
                              step="0.1"
                              value={line.taxPercent}
                              onChange={(e) =>
                                updateChargeLine(
                                  line.id,
                                  'taxPercent',
                                  Number(e.target.value)
                                )
                              }
                              className="w-16 rounded border border-slate-300 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="px-2 py-1.5 text-right font-bold text-slate-900">
                            {line.currency} {lineTotal.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Currency Totals Summary */}
              <div className="mt-3 flex flex-wrap justify-end gap-4">
                {Object.entries(totalsByCurrency).map(([cur, t]) => (
                  <div
                    key={cur}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs"
                  >
                    <div className="font-bold text-[var(--skin-banner)]">{cur} SUMMARY</div>
                    <div className="mt-1 flex gap-4 text-slate-600">
                      <span>Subtotal: {t.subtotal.toFixed(2)}</span>
                      <span>Tax: {t.tax.toFixed(2)}</span>
                      <span className="font-bold text-slate-900">
                        Grand Total: {t.grandTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}

        {activeSubTab === 'PROGRESS UPDATES' ? (
          <ProgressUpdatesPanel
            entries={progressUpdates}
            onAdd={(entry) => {
              setHasSubChanges(true);
              setProgressUpdates((prev) => [
                { id: `pu-${Date.now()}`, createdBy: 'ADMIN', ...entry },
                ...prev,
              ]);
            }}
          />
        ) : null}

        {activeSubTab === 'ATTACHMENTS' ? (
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

      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3">
        <button
          type="button"
          onClick={() => showToast('Generated Quotation PDF preview.', 'info')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          <FileDown className="h-3.5 w-3.5" />
          GENERATE PDF
        </button>
        <button
          type="submit"
          disabled={saveMutation.isPending || !canSave}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--skin-banner)] px-4 py-1.5 text-xs font-bold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          {saveMutation.isPending ? 'SAVING...' : 'SAVE'}
        </button>
      </div>

      <QuickAddModal
        isOpen={quickAddCargo}
        title="Quick Add Cargo Type"
        onClose={() => setQuickAddCargo(false)}
        onAdd={(val) => {
          setCargoOptions((prev) => (prev.includes(val) ? prev : [...prev, val]));
          setValue('cargoType', val, { shouldDirty: true });
          showToast(`Cargo type "${val}" added to options.`);
        }}
      />
    </form>
  );
};
