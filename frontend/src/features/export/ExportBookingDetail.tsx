import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Copy,
  FileUp,
  Info,
  Paperclip,
  Plus,
  Save,
  Ship,
  Trash2,
} from 'lucide-react';
import {
  BOOKING_SUB_TABS,
  CARGO_TYPES,
  CONSOL_MODES,
  EXPORT_BOOKING_STATUSES,
  EXPORT_SHIPMENT_TYPES,
  PACKAGE_TYPES,
  SAMPLE_PORTS,
  SAMPLE_VESSELS,
  STUFFING_TYPES,
  WEIGHT_UNITS,
} from './exportMasterData';
import {
  useCloneExportBookingMutation,
  useCreateExportBookingMutation,
  useExportBookingDetailQuery,
  useUpdateExportBookingMutation,
} from './useExportQueries';
import { useAuthStore } from '../../stores/authStore';
import { useTabStore } from '../../stores/useTabStore';
import { useToastStore } from '../../stores/useToastStore';
import { StatusBadge } from './exportUiHelpers';

const bookingSchema = z.object({
  shipmentType: z.string().min(1, 'Shipment type is required'),
  bookingNo: z.string().optional().default(''),
  bookingDate: z.string().min(1, 'Booking date is required'),
  status: z.string().default('DRAFT'),
  bookingRef: z.string().optional().default(''),
  placeOfReceipt: z.string().optional().default(''),
  originPort: z.string().min(1, 'Origin port is required'),
  destinationPort: z.string().min(1, 'Destination port is required'),
  placeOfDelivery: z.string().optional().default(''),
  bookingParty: z.string().min(1, 'Booking party is required'),
  salesContact: z.string().optional().default(''),
  customerCare: z.string().optional().default(''),

  shipper: z.string().min(1, 'Shipper is required'),
  shipperBranch: z.string().optional().default(''),
  shipperPo: z.string().optional().default(''),
  consignee: z.string().optional().default(''),
  consigneeBranch: z.string().optional().default(''),
  consigneeRef: z.string().optional().default(''),
  forwarder: z.string().optional().default(''),
  forwarderInternal: z.boolean().default(false),
  forwarderRef: z.string().optional().default(''),
  cha: z.string().optional().default(''),
  chaInternal: z.boolean().default(false),
  chaRef: z.string().optional().default(''),
  transporter: z.string().optional().default(''),
  transporterRef: z.string().optional().default(''),
  liner: z.string().optional().default(''),
  linerBranch: z.string().optional().default(''),
  linerRef: z.string().optional().default(''),
  coloader: z.string().optional().default(''),
  coloaderBranch: z.string().optional().default(''),
  coloaderRef: z.string().optional().default(''),
  notifyParty: z.string().optional().default(''),
  notifyPartyRef: z.string().optional().default(''),
  overseasAgent: z.string().optional().default(''),
  overseasAgentRef: z.string().optional().default(''),
  cfs: z.string().optional().default(''),
  refBooking: z.string().optional().default(''),
  moreParties: z.boolean().default(false),
  icd: z.boolean().default(false),

  vesselName: z.string().optional().default(''),
  voyageNo: z.string().optional().default(''),
  rotationNo: z.string().optional().default(''),
  vesselCutOffDate: z.string().optional().default(''),
  cargoCutOffDate: z.string().optional().default(''),
  vesselArrival: z.string().optional().default(''),
  linerBkgNo: z.string().optional().default(''),
  linerBkgDate: z.string().optional().default(''),
  agentApprovedDate: z.string().optional().default(''),

  packageDetails: z.string().optional().default(''),
  noOfPackages: z.coerce.number().int().min(0).default(0),
  packageType: z.string().optional().default(''),
  cargoType: z.string().optional().default(''),
  grossWt: z.coerce.number().min(0).default(0),
  netWt: z.coerce.number().min(0).default(0),
  wtUnit: z.string().min(1, 'Weight unit is required').default('KGS'),
  volumeCbm: z.coerce.number().min(0).default(0),
  freightPaymentMode: z.string().default('PrePaid'),
  natureOfContract: z.string().optional().default(''),
  cargoReceivedDate: z.string().optional().default(''),
  noOfContainer: z.coerce.number().int().min(0).default(0),
  stuffingType: z.string().optional().default(''),
  blType: z.string().optional().default(''),
  consolMode: z.string().default('CY/CY'),
  consol: z.boolean().default(false),
  dgCargo: z.boolean().default(false),

  remarks: z.string().optional().default(''),
  commodity: z.string().optional().default(''),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

interface ExportBookingDetailProps {
  bookingId?: string;
  initialShipmentType?: string;
}

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-[var(--skin-banner)] focus:outline-none';
const labelCls = 'mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600';

export function ExportBookingDetail({
  bookingId,
  initialShipmentType = 'EXP_SEA_FCL',
}: ExportBookingDetailProps): React.ReactElement {
  const user = useAuthStore((s) => s.user);
  const openTab = useTabStore((s) => s.openTab);
  const showToast = useToastStore((s) => s.showToast);

  const [activeSubTab, setActiveSubTab] = useState<(typeof BOOKING_SUB_TABS)[number]>('MAIN');
  const [vessels, setVessels] = useState<string[]>(SAMPLE_VESSELS);
  const [showUploadDrawer, setShowUploadDrawer] = useState(false);
  const [attachments, setAttachments] = useState<Array<{ name: string; size?: number }>>([]);
  const [subTabNotes, setSubTabNotes] = useState<Record<string, string>>({});

  const { data: existingBooking, isLoading } = useExportBookingDetailQuery(bookingId);
  const createMutation = useCreateExportBookingMutation();
  const updateMutation = useUpdateExportBookingMutation();
  const cloneMutation = useCloneExportBookingMutation();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      shipmentType: initialShipmentType,
      bookingNo: '',
      bookingDate: new Date().toISOString().slice(0, 10),
      status: 'DRAFT',
      bookingRef: '',
      placeOfReceipt: '',
      originPort: '',
      destinationPort: '',
      placeOfDelivery: '',
      bookingParty: '',
      salesContact: user?.name ?? 'ADMIN',
      customerCare: '',
      shipper: '',
      shipperBranch: '',
      shipperPo: '',
      consignee: '',
      consigneeBranch: '',
      consigneeRef: '',
      forwarder: '',
      forwarderInternal: false,
      forwarderRef: '',
      cha: '',
      chaInternal: false,
      chaRef: '',
      transporter: '',
      transporterRef: '',
      liner: '',
      linerBranch: '',
      linerRef: '',
      coloader: '',
      coloaderBranch: '',
      coloaderRef: '',
      notifyParty: '',
      notifyPartyRef: '',
      overseasAgent: '',
      overseasAgentRef: '',
      cfs: '',
      refBooking: '',
      moreParties: false,
      icd: false,
      vesselName: '',
      voyageNo: '',
      rotationNo: '',
      vesselCutOffDate: '',
      cargoCutOffDate: '',
      vesselArrival: '',
      linerBkgNo: '',
      linerBkgDate: '',
      agentApprovedDate: '',
      packageDetails: '',
      noOfPackages: 0,
      packageType: '',
      cargoType: '',
      grossWt: 0,
      netWt: 0,
      wtUnit: 'KGS',
      volumeCbm: 0,
      freightPaymentMode: 'PrePaid',
      natureOfContract: '',
      cargoReceivedDate: '',
      noOfContainer: 0,
      stuffingType: '',
      blType: '',
      consolMode: 'CY/CY',
      consol: false,
      dgCargo: false,
      remarks: '',
      commodity: '',
    },
  });

  useEffect(() => {
    if (existingBooking) {
      reset({
        ...existingBooking,
        freightPaymentMode: existingBooking.freightPaymentMode || 'PrePaid',
        wtUnit: existingBooking.wtUnit || 'KGS',
        consolMode: existingBooking.consolMode || 'CY/CY',
      });
      setAttachments(existingBooking.attachments ?? []);
      setSubTabNotes((existingBooking.subTabData as Record<string, string>) ?? {});
    }
  }, [existingBooking, reset]);

  const onSubmit = async (values: BookingFormValues) => {
    const payload = {
      ...values,
      attachments,
      subTabData: subTabNotes,
    };
    try {
      if (bookingId) {
        const updated = await updateMutation.mutateAsync({ id: bookingId, payload });
        reset(values);
        showToast(`Booking ${updated.bookingNo} updated successfully`);
      } else {
        const created = await createMutation.mutateAsync(payload);
        showToast(`Booking ${created.bookingNo} created successfully`);
        openTab({
          id: `export-booking-${created.id}`,
          title: `BOOKING ${created.bookingNo}`,
          moduleKey: 'EXPORT_BOOKING_DETAIL',
          params: { id: created.id },
        });
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save booking', 'error');
    }
  };

  const handleClone = async () => {
    if (!bookingId) {
      showToast('Save the booking first before cloning', 'info');
      return;
    }
    try {
      const cloned = await cloneMutation.mutateAsync(bookingId);
      showToast(`Cloned into Booking ${cloned.bookingNo}`);
      openTab({
        id: `export-booking-${cloned.id}`,
        title: `BOOKING ${cloned.bookingNo}`,
        moduleKey: 'EXPORT_BOOKING_DETAIL',
        params: { id: cloned.id },
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to clone booking', 'error');
    }
  };

  const handleQuickAddVessel = () => {
    const name = window.prompt('Enter Vessel Name:');
    if (name && name.trim()) {
      const upper = name.trim().toUpperCase();
      if (!vessels.includes(upper)) {
        setVessels((prev) => [upper, ...prev]);
      }
      showToast(`Added vessel ${upper}`);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setAttachments((prev) => [
      ...prev,
      ...files.map((f) => ({ name: f.name, size: f.size })),
    ]);
    showToast(`Attached ${files.length} file(s)`);
    e.target.value = '';
  };

  const shipmentTypeLabel =
    EXPORT_SHIPMENT_TYPES.find((s) => s.value === watch('shipmentType'))?.label ??
    watch('shipmentType');

  if (bookingId && isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
        Loading export booking details...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Header Summary Bar */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--skin-banner)] px-4 py-2.5 text-white">
          <div className="flex items-center gap-2">
            <Ship className="h-4 w-4" />
            <h2 className="text-xs font-extrabold uppercase tracking-wider">
              BOOKING DETAILS — {shipmentTypeLabel}
            </h2>
          </div>
          <StatusBadge status={watch('status') || 'DRAFT'} />
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelCls}>Shipment Type</label>
            <select {...register('shipmentType')} className={inputCls}>
              {EXPORT_SHIPMENT_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Booking No</label>
            <input
              {...register('bookingNo')}
              placeholder="Auto-generated if empty"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Date</label>
            <input type="date" {...register('bookingDate')} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select {...register('status')} className={inputCls}>
              {EXPORT_BOOKING_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Booking Ref</label>
            <input {...register('bookingRef')} placeholder="Enter Booking Ref" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Place of Receipt</label>
            <input
              {...register('placeOfReceipt')}
              list="export-ports-list"
              placeholder="Place of Receipt"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>
              Origin Port <span className="text-red-500">*</span>
            </label>
            <input
              {...register('originPort')}
              list="export-ports-list"
              placeholder="Origin Port"
              className={inputCls}
            />
            {errors.originPort ? (
              <p className="mt-0.5 text-[10px] text-red-600">{errors.originPort.message}</p>
            ) : null}
          </div>
          <div>
            <label className={labelCls}>
              Destination Port <span className="text-red-500">*</span>
            </label>
            <input
              {...register('destinationPort')}
              list="export-ports-list"
              placeholder="Destination Port"
              className={inputCls}
            />
            {errors.destinationPort ? (
              <p className="mt-0.5 text-[10px] text-red-600">{errors.destinationPort.message}</p>
            ) : null}
          </div>

          <div>
            <label className={labelCls}>Place of Delivery</label>
            <input
              {...register('placeOfDelivery')}
              list="export-ports-list"
              placeholder="Place of Delivery"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>
              Booking Party <span className="text-red-500">*</span>
            </label>
            <input
              {...register('bookingParty')}
              placeholder="Select / Enter Booking Party"
              className={inputCls}
            />
            {errors.bookingParty ? (
              <p className="mt-0.5 text-[10px] text-red-600">{errors.bookingParty.message}</p>
            ) : null}
          </div>
          <div>
            <label className={labelCls}>Sales Contact</label>
            <input {...register('salesContact')} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Customer Care</label>
            <input {...register('customerCare')} placeholder="Customer Care" className={inputCls} />
          </div>
        </div>

        <datalist id="export-ports-list">
          {SAMPLE_PORTS.map((port) => (
            <option key={port} value={port} />
          ))}
        </datalist>

        {/* 15 Inner Sub-Tabs */}
        <div className="flex overflow-x-auto border-t border-slate-200 bg-slate-50 px-2 pt-2">
          {BOOKING_SUB_TABS.map((tab) => {
            const active = activeSubTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveSubTab(tab)}
                className={`whitespace-nowrap rounded-t-lg border-x border-t px-3 py-1.5 text-[11px] font-bold transition-colors ${
                  active
                    ? 'border-slate-200 bg-white text-[var(--skin-banner)]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN TAB */}
      {activeSubTab === 'MAIN' ? (
        <>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {/* Involved Parties */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <div className="bg-[var(--skin-banner)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
                Involved Parties
              </div>
              <div className="space-y-2.5 p-4">
                <div className="grid grid-cols-12 gap-2 text-[10px] font-bold uppercase text-slate-500">
                  <div className="col-span-6">Party Name</div>
                  <div className="col-span-3">Branch / Internal</div>
                  <div className="col-span-3">PO# / REF#</div>
                </div>

                {/* Shipper */}
                <div className="grid grid-cols-12 items-start gap-2">
                  <div className="col-span-6">
                    <label className={labelCls}>
                      Shipper <span className="text-red-500">*</span>
                    </label>
                    <input {...register('shipper')} placeholder="Shipper name" className={inputCls} />
                    {errors.shipper ? (
                      <p className="mt-0.5 text-[10px] text-red-600">{errors.shipper.message}</p>
                    ) : null}
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>Branch</label>
                    <input {...register('shipperBranch')} placeholder="Branch" className={inputCls} />
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>PO#</label>
                    <input {...register('shipperPo')} placeholder="PO#" className={inputCls} />
                  </div>
                </div>

                {/* Consignee */}
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-6">
                    <label className={labelCls}>Consignee</label>
                    <input {...register('consignee')} placeholder="Consignee name" className={inputCls} />
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>Branch</label>
                    <input {...register('consigneeBranch')} placeholder="Branch" className={inputCls} />
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>REF#</label>
                    <input {...register('consigneeRef')} placeholder="REF#" className={inputCls} />
                  </div>
                </div>

                {/* Forwarder */}
                <div className="grid grid-cols-12 items-end gap-2">
                  <div className="col-span-6">
                    <label className={labelCls}>Forwarder</label>
                    <input {...register('forwarder')} placeholder="Forwarder" className={inputCls} />
                  </div>
                  <div className="col-span-3 pb-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <input type="checkbox" {...register('forwarderInternal')} className="accent-[var(--skin-banner)]" />
                      <span>INTERNAL</span>
                    </label>
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>REF#</label>
                    <input {...register('forwarderRef')} placeholder="REF#" className={inputCls} />
                  </div>
                </div>

                {/* CHA */}
                <div className="grid grid-cols-12 items-end gap-2">
                  <div className="col-span-6">
                    <label className={labelCls}>Custom House Agent</label>
                    <input {...register('cha')} placeholder="CHA" className={inputCls} />
                  </div>
                  <div className="col-span-3 pb-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <input type="checkbox" {...register('chaInternal')} className="accent-[var(--skin-banner)]" />
                      <span>INTERNAL</span>
                    </label>
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>REF#</label>
                    <input {...register('chaRef')} placeholder="REF#" className={inputCls} />
                  </div>
                </div>

                {/* Transporter */}
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-9">
                    <label className={labelCls}>Transporter</label>
                    <input {...register('transporter')} placeholder="Transporter" className={inputCls} />
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>REF#</label>
                    <input {...register('transporterRef')} placeholder="REF#" className={inputCls} />
                  </div>
                </div>

                {/* Liner */}
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-6">
                    <label className={labelCls}>Liner</label>
                    <input {...register('liner')} placeholder="Shipping Liner" className={inputCls} />
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>Branch</label>
                    <input {...register('linerBranch')} placeholder="Branch" className={inputCls} />
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>REF#</label>
                    <input {...register('linerRef')} placeholder="REF#" className={inputCls} />
                  </div>
                </div>

                {/* Coloader */}
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-6">
                    <label className={labelCls}>Coloader</label>
                    <input {...register('coloader')} placeholder="Coloader" className={inputCls} />
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>Branch</label>
                    <input {...register('coloaderBranch')} placeholder="Branch" className={inputCls} />
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>REF#</label>
                    <input {...register('coloaderRef')} placeholder="REF#" className={inputCls} />
                  </div>
                </div>

                {/* Notify Party */}
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-9">
                    <label className={labelCls}>Notify Party</label>
                    <input {...register('notifyParty')} placeholder="Notify Party" className={inputCls} />
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>REF#</label>
                    <input {...register('notifyPartyRef')} placeholder="REF#" className={inputCls} />
                  </div>
                </div>

                {/* Overseas Agent */}
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-9">
                    <label className={labelCls}>Overseas Agent</label>
                    <input {...register('overseasAgent')} placeholder="Overseas Agent" className={inputCls} />
                  </div>
                  <div className="col-span-3">
                    <label className={labelCls}>REF#</label>
                    <input {...register('overseasAgentRef')} placeholder="REF#" className={inputCls} />
                  </div>
                </div>

                {/* CFS + Ref Booking + Flags */}
                <div>
                  <label className={labelCls}>Container Freight Station</label>
                  <input {...register('cfs')} placeholder="Container Freight Station" className={inputCls} />
                </div>

                <div className="grid grid-cols-12 items-center gap-2 pt-1">
                  <div className="col-span-6">
                    <label className={labelCls}>Ref Booking</label>
                    <input {...register('refBooking')} placeholder="Ref Booking" className={inputCls} />
                  </div>
                  <div className="col-span-3 pt-4">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <input type="checkbox" {...register('moreParties')} className="accent-[var(--skin-banner)]" />
                      <span>MORE PARTYS</span>
                    </label>
                  </div>
                  <div className="col-span-3 pt-4">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <input type="checkbox" {...register('icd')} className="accent-[var(--skin-banner)]" />
                      <span>ICD</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Vessel/Voyage + Shipment Details */}
            <div className="space-y-4">
              {/* Vessel/Voyage Details */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="bg-[var(--skin-banner)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
                  Vessel / Voyage Details
                </div>
                <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
                  <div>
                    <label className={labelCls}>Vessel Name</label>
                    <div className="flex gap-1">
                      <select {...register('vesselName')} className={inputCls}>
                        <option value="">--SELECT--</option>
                        {vessels.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleQuickAddVessel}
                        title="Add Vessel"
                        className="shrink-0 rounded-lg border border-slate-300 bg-slate-50 px-2 text-slate-700 hover:bg-slate-100"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Voyage No</label>
                    <input {...register('voyageNo')} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Rotation No</label>
                    <input {...register('rotationNo')} className={inputCls} />
                  </div>

                  <div>
                    <label className={labelCls}>Vessel Cut-Of-Date</label>
                    <input type="datetime-local" {...register('vesselCutOffDate')} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Cargo Cut Off</label>
                    <input type="datetime-local" {...register('cargoCutOffDate')} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Vessel Arrival</label>
                    <input type="date" {...register('vesselArrival')} className={inputCls} />
                  </div>

                  <div>
                    <label className={labelCls}>Liner Bkg No</label>
                    <input {...register('linerBkgNo')} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Liner Bkg Date</label>
                    <input type="date" {...register('linerBkgDate')} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Agent Approved Date</label>
                    <input type="date" {...register('agentApprovedDate')} className={inputCls} />
                  </div>
                </div>
              </div>

              {/* Shipment Details */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="bg-[var(--skin-banner)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
                  Shipment Details
                </div>
                <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Package Details</label>
                    <input {...register('packageDetails')} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>No of Packages</label>
                    <input type="number" min={0} {...register('noOfPackages')} className={inputCls} />
                  </div>

                  <div>
                    <label className={labelCls}>Package Type</label>
                    <select {...register('packageType')} className={inputCls}>
                      <option value="">--SELECT--</option>
                      {PACKAGE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Cargo Type</label>
                    <select {...register('cargoType')} className={inputCls}>
                      <option value="">--SELECT--</option>
                      {CARGO_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Gross Wt</label>
                    <input type="number" step="0.01" min={0} {...register('grossWt')} className={inputCls} />
                  </div>

                  <div>
                    <label className={labelCls}>Net Wt</label>
                    <input type="number" step="0.01" min={0} {...register('netWt')} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>
                      Wt Unit <span className="text-red-500">*</span>
                    </label>
                    <select {...register('wtUnit')} className={inputCls}>
                      {WEIGHT_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Volume in CBM</label>
                    <input type="number" step="0.001" min={0} {...register('volumeCbm')} className={inputCls} />
                  </div>

                  <div>
                    <label className={labelCls}>Freight Payment Mode</label>
                    <div className="flex items-center gap-4 pt-1.5 text-xs font-semibold text-slate-700">
                      <label className="inline-flex cursor-pointer items-center gap-1.5">
                        <input
                          type="radio"
                          value="PrePaid"
                          {...register('freightPaymentMode')}
                          className="accent-[var(--skin-banner)]"
                        />
                        <span>PrePaid</span>
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5">
                        <input
                          type="radio"
                          value="Collect"
                          {...register('freightPaymentMode')}
                          className="accent-[var(--skin-banner)]"
                        />
                        <span>Collect</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Nature of Contract</label>
                    <input {...register('natureOfContract')} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Cargo Received Date</label>
                    <input type="datetime-local" {...register('cargoReceivedDate')} className={inputCls} />
                  </div>

                  <div>
                    <label className={labelCls}>No of Container</label>
                    <input type="number" min={0} {...register('noOfContainer')} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Stuffing Type</label>
                    <select {...register('stuffingType')} className={inputCls}>
                      <option value="">--SELECT--</option>
                      {STUFFING_TYPES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>BL Type</label>
                    <select {...register('blType')} className={inputCls}>
                      <option value="">--SELECT--</option>
                      <option value="HOUSE">HOUSE</option>
                      <option value="BL MASTER">BL MASTER</option>
                      <option value="SEAWAY">SEAWAY</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelCls}>Consol Mode</label>
                    <select {...register('consolMode')} className={inputCls}>
                      {CONSOL_MODES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-4 pt-5 sm:col-span-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <input type="checkbox" {...register('consol')} className="accent-[var(--skin-banner)]" />
                      <span>CONSOL</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <input type="checkbox" {...register('dgCargo')} className="accent-[var(--skin-banner)]" />
                      <span>DG CARGO</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Textareas */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <label className={labelCls}>Remarks</label>
              <textarea
                rows={3}
                {...register('remarks')}
                placeholder="Booking remarks..."
                className={inputCls}
              />
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <label className={labelCls}>Commodity</label>
              <textarea
                rows={3}
                {...register('commodity')}
                placeholder="Commodity description..."
                className={inputCls}
              />
            </div>
          </div>
        </>
      ) : activeSubTab === 'HISTORY' ? (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-700">
            Booking Audit History
          </h3>
          {existingBooking?.history && existingBooking.history.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {existingBooking.history.map((h, idx) => (
                <div key={idx} className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
                  <div>
                    <span className="font-bold text-slate-800">{h.action}</span>{' '}
                    <span className="text-slate-600">— {h.details}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {h.actor} • {new Date(h.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No history recorded yet. Save the booking to log activity.</p>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
            <Info className="h-4 w-4 text-[var(--skin-banner)]" />
            <span>{activeSubTab} Notes &amp; Reference</span>
          </div>
          <textarea
            rows={5}
            value={subTabNotes[activeSubTab] ?? ''}
            onChange={(e) =>
              setSubTabNotes((prev) => ({ ...prev, [activeSubTab]: e.target.value }))
            }
            placeholder={`Enter ${activeSubTab.toLowerCase()} details or reference numbers...`}
            className={inputCls}
          />
        </div>
      )}

      {/* Upload Options Drawer */}
      {showUploadDrawer ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <Paperclip className="h-3.5 w-3.5" />
              Booking Attachments ({attachments.length})
            </span>
            <label className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700">
              Select Files
              <input type="file" multiple className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
          {attachments.length > 0 ? (
            <ul className="space-y-1 text-xs text-slate-700">
              {attachments.map((att, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between rounded-lg border border-emerald-200 bg-white px-3 py-1.5"
                >
                  <span>{att.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachments((p) => p.filter((_, i) => i !== idx))}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">No files attached yet.</p>
          )}
        </div>
      ) : null}

      {/* Bottom Right Action Bar */}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setShowUploadDrawer((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
        >
          <FileUp className="h-3.5 w-3.5" />
          <span>Upload Options</span>
        </button>

        <button
          type="submit"
          disabled={(Boolean(bookingId) && !isDirty) || createMutation.isPending || updateMutation.isPending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--skin-banner)] px-4 py-2 text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save'}</span>
        </button>

        <button
          type="button"
          onClick={handleClone}
          disabled={!bookingId || cloneMutation.isPending}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>BOOKING CLONE</span>
        </button>
      </div>
    </form>
  );
}
