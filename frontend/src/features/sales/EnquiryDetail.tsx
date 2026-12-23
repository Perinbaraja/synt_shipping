import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Save } from 'lucide-react';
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
import { EnquiryRecord } from './salesTypes';
import { useEnquiries, useLeads, useSaveEnquiry } from './useSalesQueries';

const enquirySchema = z.object({
  customerType: z.enum(['EXISTING COMPANY', 'LEAD COMPANY']),
  company: z.string().trim().min(1, 'Company is required'),
  branch: z.string(),
  contactName: z.string(),
  designation: z.string(),
  mobileCountryCode: z.string(),
  mobile: optionalMobileSchema,
  landline: optionalLandlineSchema,
  email: optionalEmailSchema,
  address: z.string(),
  enquiryNo: z.string(),
  enquiryDate: z.string(),
  cutoffDate: z.string(),
  applicableTo: z.array(z.string()).min(1, 'Select at least one Applicable To'),
  enquiryProspect: z.string(),
  salesContact: z.string(),
  status: z.string(),
  shipmentType: z.string().min(1, 'Shipment Type is required'),
  placeOfReceipt: z.string(),
  originPort: z.string(),
  destinationPort: z.string(),
  placeOfDelivery: z.string(),
  cargoType: z.string(),
  dgCargo: z.boolean(),
  noOfPackages: z.coerce.number().min(0),
  packageType: z.string(),
  shipmentTerm: z.string(),
  wtUnit: z.string(),
  netWt: z.coerce.number().min(0),
  grossWt: z.coerce.number().min(0),
  chargeWt: z.coerce.number().min(0),
  invoiceValue: z.coerce.number().min(0),
  invoiceCurrency: z.string(),
});

type EnquiryFormValues = z.infer<typeof enquirySchema>;

interface EnquiryDetailProps {
  tabId: string;
  enquiryId?: string;
}

type SubTabKey = 'ENQUIRY MAIN' | 'PROGRESS UPDATES' | 'ATTACHMENTS' | 'HISTORY';

export const EnquiryDetail: React.FC<EnquiryDetailProps> = ({
  tabId,
  enquiryId,
}) => {
  const { data: enquiries = [] } = useEnquiries();
  const { data: leads = [] } = useLeads();
  const saveMutation = useSaveEnquiry();
  const setTabDirty = useTabStore((s) => s.setTabDirty);
  const showToast = useToastStore((s) => s.showToast);

  const existing = enquiries.find((e) => e.id === enquiryId);

  const [activeSubTab, setActiveSubTab] = useState<SubTabKey>('ENQUIRY MAIN');
  const [cargoOptions, setCargoOptions] = useState(MASTER_OPTIONS.cargoTypes);
  const [companyOptions, setCompanyOptions] = useState(() =>
    leads.map((l) => l.companyName)
  );
  const [quickAdd, setQuickAdd] = useState<'company' | 'cargo' | null>(null);
  const [progressUpdates, setProgressUpdates] = useState<ProgressUpdateEntry[]>(
    existing?.progressUpdates ?? []
  );
  const [attachments, setAttachments] = useState<AttachmentEntry[]>(
    existing?.attachments ?? []
  );
  const [hasSubChanges, setHasSubChanges] = useState(false);

  useEffect(() => {
    setCompanyOptions(leads.map((l) => l.companyName));
  }, [leads]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      customerType: existing?.customerType ?? 'EXISTING COMPANY',
      company: existing?.company ?? '',
      branch: existing?.branch ?? 'CHENNAI HQ',
      contactName: existing?.contactName ?? '',
      designation: existing?.designation ?? '',
      mobileCountryCode: existing?.mobileCountryCode ?? '+91',
      mobile: existing?.mobile ?? '',
      landline: existing?.landline ?? '',
      email: existing?.email ?? '',
      address: existing?.address ?? '',
      enquiryNo:
        existing?.enquiryNo ?? `ENQ/26-27/${Math.floor(1000 + Math.random() * 9000)}`,
      enquiryDate: existing?.enquiryDate ?? new Date().toISOString().slice(0, 10),
      cutoffDate: existing?.cutoffDate ?? '',
      applicableTo: existing?.applicableTo ?? ['Shipper'],
      enquiryProspect: existing?.enquiryProspect ?? 'HOT',
      salesContact: existing?.salesContact ?? 'RAMSIVA',
      status: existing?.status ?? 'OPEN',
      shipmentType: existing?.shipmentType ?? 'EXP SEA FCL',
      placeOfReceipt: existing?.placeOfReceipt ?? '',
      originPort: existing?.originPort ?? '',
      destinationPort: existing?.destinationPort ?? '',
      placeOfDelivery: existing?.placeOfDelivery ?? '',
      cargoType: existing?.cargoType ?? 'GENERAL CARGO',
      dgCargo: existing?.dgCargo ?? false,
      noOfPackages: existing?.noOfPackages ?? 0,
      packageType: existing?.packageType ?? 'PALLETS',
      shipmentTerm: existing?.shipmentTerm ?? 'FOB',
      wtUnit: existing?.wtUnit ?? 'KGS',
      netWt: existing?.netWt ?? 0,
      grossWt: existing?.grossWt ?? 0,
      chargeWt: existing?.chargeWt ?? 0,
      invoiceValue: existing?.invoiceValue ?? 0,
      invoiceCurrency: existing?.invoiceCurrency ?? 'USD',
    },
  });

  useEffect(() => {
    if (existing) {
      reset(existing);
      setProgressUpdates(existing.progressUpdates);
      setAttachments(existing.attachments);
      setHasSubChanges(false);
    }
  }, [existing, reset]);

  const canSave = isDirty || hasSubChanges;

  useEffect(() => {
    setTabDirty(tabId, canSave);
  }, [canSave, tabId, setTabDirty]);

  const handleCompanySelect = (selectedName: string): void => {
    setValue('company', selectedName, { shouldDirty: true });
    const match = leads.find((l) => l.companyName === selectedName);
    if (match) {
      setValue('address', match.address);
      const primary = match.contacts[0];
      if (primary) {
        setValue('contactName', primary.name);
        setValue('designation', primary.designation);
        setValue('mobileCountryCode', primary.countryCode);
        setValue('mobile', primary.mobile);
        setValue('landline', primary.phone);
        setValue('email', primary.email);
      }
    }
  };

  const onSubmit = async (values: EnquiryFormValues): Promise<void> => {
    if (!canSave) return;
    const payload: EnquiryRecord = {
      id: existing?.id ?? `enq-${Date.now()}`,
      ...values,
      portOfDischarge: values.destinationPort,
      quotationSent: existing?.quotationSent ?? 'NO',
      financialYear: existing?.financialYear ?? '2026-27',
      progressUpdates,
      attachments,
      history: existing?.history ?? [],
    };
    await saveMutation.mutateAsync(payload);
    setHasSubChanges(false);
    setTabDirty(tabId, false);
    showToast(`Enquiry "${payload.enquiryNo}" has been saved successfully.`);

    if (!existing) {
      reset({
        customerType: 'EXISTING COMPANY',
        company: '',
        branch: 'CHENNAI HQ',
        contactName: '',
        designation: '',
        mobileCountryCode: '+91',
        mobile: '',
        landline: '',
        email: '',
        address: '',
        enquiryNo: `ENQ/26-27/${Math.floor(1000 + Math.random() * 9000)}`,
        enquiryDate: new Date().toISOString().slice(0, 10),
        cutoffDate: '',
        applicableTo: ['Shipper'],
        enquiryProspect: 'HOT',
        salesContact: 'RAMSIVA',
        status: 'OPEN',
        shipmentType: 'EXP SEA FCL',
        placeOfReceipt: '',
        originPort: '',
        destinationPort: '',
        placeOfDelivery: '',
        cargoType: 'GENERAL CARGO',
        dgCargo: false,
        noOfPackages: 0,
        packageType: 'PALLETS',
        shipmentTerm: 'FOB',
        wtUnit: 'KGS',
        netWt: 0,
        grossWt: 0,
        chargeWt: 0,
        invoiceValue: 0,
        invoiceCurrency: 'USD',
      });
      setProgressUpdates([]);
      setAttachments([]);
      setActiveSubTab('ENQUIRY MAIN');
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
        <h2 className="text-xs font-bold tracking-wider">ENQUIRY DETAILS</h2>
        <span className="rounded bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
          {existing ? existing.enquiryNo : 'NEW ENQUIRY'}
        </span>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-100 px-4 pt-2">
        {(
          ['ENQUIRY MAIN', 'PROGRESS UPDATES', 'ATTACHMENTS', 'HISTORY'] as SubTabKey[]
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
        {activeSubTab === 'ENQUIRY MAIN' ? (
          <>
            {/* Card 1: Company Details */}
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--skin-banner)]">
                Company Details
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
                  <div className="flex gap-1">
                    <select
                      {...register('company')}
                      onChange={(e) => handleCompanySelect(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="">Select company...</option>
                      {companyOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setQuickAdd('company')}
                      className="rounded-lg bg-[var(--skin-banner)] px-2 text-white"
                      title="Quick Add Company"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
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
                  <div className="flex gap-1">
                    <select
                      {...register('mobileCountryCode')}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                      <option value="+44">+44</option>
                    </select>
                    <input
                      type="tel"
                      {...register('mobile')}
                      className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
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

            {/* Card 2: Enquiry Details */}
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--skin-banner)]">
                Enquiry Details
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    ENQUIRY NO
                  </label>
                  <input
                    type="text"
                    {...register('enquiryNo')}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    ENQUIRY DATE
                  </label>
                  <input
                    type="date"
                    {...register('enquiryDate')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    ENQUIRY RESPONSE CUT-OFF DATE
                  </label>
                  <input
                    type="date"
                    {...register('cutoffDate')}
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
                    ENQUIRY PROSPECT
                  </label>
                  <select
                    {...register('enquiryProspect')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {MASTER_OPTIONS.prospects.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    SALES CONTACT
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

            {/* Card 3: Shipment Details */}
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--skin-banner)]">
                Shipment Details
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
                    ORIGIN PORT
                  </label>
                  <input
                    type="text"
                    {...register('originPort')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    DESTINATION PORT
                  </label>
                  <input
                    type="text"
                    {...register('destinationPort')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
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
                      onClick={() => setQuickAdd('cargo')}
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
                    WT UNIT
                  </label>
                  <select
                    {...register('wtUnit')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="KGS">KGS</option>
                    <option value="MT">MT</option>
                    <option value="LBS">LBS</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    NET WT
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('netWt')}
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
                    INVOICE VALUE
                  </label>
                  <div className="flex gap-1">
                    <select
                      {...register('invoiceCurrency')}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                    >
                      {MASTER_OPTIONS.currencies.map((cur) => (
                        <option key={cur} value={cur}>
                          {cur}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      {...register('invoiceValue')}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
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

      <QuickAddModal
        isOpen={quickAdd === 'company'}
        title="Quick Add Company"
        onClose={() => setQuickAdd(null)}
        onAdd={(val) => {
          setCompanyOptions((prev) =>
            prev.includes(val) ? prev : [...prev, val]
          );
          setValue('company', val, { shouldDirty: true });
          showToast(`Company "${val}" added to options.`);
        }}
      />
      <QuickAddModal
        isOpen={quickAdd === 'cargo'}
        title="Quick Add Cargo Type"
        onClose={() => setQuickAdd(null)}
        onAdd={(val) => {
          setCargoOptions((prev) => (prev.includes(val) ? prev : [...prev, val]));
          setValue('cargoType', val, { shouldDirty: true });
          showToast(`Cargo type "${val}" added to options.`);
        }}
      />
    </form>
  );
};
