import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, Plus, Save, Trash2 } from 'lucide-react';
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
  getMobileError,
  isValidEmail,
  isValidLandline,
  optionalPinCodeSchema,
} from '../../utils/validation';
import { MASTER_OPTIONS } from './salesMockData';
import { LeadCompany, LeadContact } from './salesTypes';
import { useLeads, useSaveLead } from './useSalesQueries';

const leadSchema = z.object({
  companyName: z.string().trim().min(1, 'Company Name is required'),
  cargoType: z.string(),
  serviceType: z.string(),
  website: z
    .string()
    .trim()
    .refine(
      (v) => !v || /^https?:\/\/.+/i.test(v),
      'Website must start with http:// or https://'
    ),
  leadSource: z.string(),
  prospect: z.string(),
  applicableTo: z.array(z.string()),
  salesContact: z.string(),
  status: z.string(),
  companyProfile: z.string(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  pinCode: optionalPinCodeSchema,
});

type LeadFormValues = z.infer<typeof leadSchema>;

interface LeadCompanyDetailProps {
  tabId: string;
  leadId?: string;
}

type DetailTabKey = 'MAIN' | 'PROGRESS UPDATES' | 'ATTACHMENTS' | 'HISTORY';

export const LeadCompanyDetail: React.FC<LeadCompanyDetailProps> = ({
  tabId,
  leadId,
}) => {
  const { data: leads = [] } = useLeads();
  const saveLeadMutation = useSaveLead();
  const setTabDirty = useTabStore((s) => s.setTabDirty);
  const showToast = useToastStore((s) => s.showToast);

  const existingLead = leads.find((l) => l.id === leadId);

  const [activeSubTab, setActiveSubTab] = useState<DetailTabKey>('MAIN');
  const [cargoOptions, setCargoOptions] = useState(MASTER_OPTIONS.cargoTypes);
  const [sourceOptions, setSourceOptions] = useState(MASTER_OPTIONS.leadSources);
  const [quickAdd, setQuickAdd] = useState<'cargo' | 'source' | null>(null);

  const [contacts, setContacts] = useState<LeadContact[]>(
    existingLead?.contacts ?? [
      {
        id: `lc-${Date.now()}`,
        name: '',
        designation: '',
        countryCode: '+91',
        mobile: '',
        phone: '',
        email: '',
        teamsId: '',
        keyPerson: true,
      },
    ]
  );
  const [progressUpdates, setProgressUpdates] = useState<ProgressUpdateEntry[]>(
    existingLead?.progressUpdates ?? []
  );
  const [attachments, setAttachments] = useState<AttachmentEntry[]>(
    existingLead?.attachments ?? []
  );
  const [hasSubChanges, setHasSubChanges] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      companyName: existingLead?.companyName ?? '',
      cargoType: existingLead?.cargoType ?? 'GENERAL CARGO',
      serviceType: existingLead?.serviceType ?? 'SEA FCL',
      website: existingLead?.website ?? '',
      leadSource: existingLead?.leadSource ?? 'COLD CALL',
      prospect: existingLead?.prospect ?? 'HOT',
      applicableTo: existingLead?.applicableTo ?? ['Shipper'],
      salesContact: existingLead?.salesContact ?? 'RAMSIVA',
      status: existingLead?.status ?? 'OPEN',
      companyProfile: existingLead?.companyProfile ?? '',
      address: existingLead?.address ?? '',
      city: existingLead?.city ?? '',
      state: existingLead?.state ?? '',
      country: existingLead?.country ?? 'INDIA',
      pinCode: existingLead?.pinCode ?? '',
    },
  });

  useEffect(() => {
    if (existingLead) {
      reset({
        companyName: existingLead.companyName,
        cargoType: existingLead.cargoType,
        serviceType: existingLead.serviceType,
        website: existingLead.website,
        leadSource: existingLead.leadSource,
        prospect: existingLead.prospect,
        applicableTo: existingLead.applicableTo,
        salesContact: existingLead.salesContact,
        status: existingLead.status,
        companyProfile: existingLead.companyProfile,
        address: existingLead.address,
        city: existingLead.city,
        state: existingLead.state,
        country: existingLead.country,
        pinCode: existingLead.pinCode,
      });
      setContacts(existingLead.contacts);
      setProgressUpdates(existingLead.progressUpdates);
      setAttachments(existingLead.attachments);
      setHasSubChanges(false);
    }
  }, [existingLead, reset]);

  const canSave = isDirty || hasSubChanges;

  useEffect(() => {
    setTabDirty(tabId, canSave);
  }, [canSave, tabId, setTabDirty]);

  const onSubmit = async (values: LeadFormValues): Promise<void> => {
    if (!canSave) return;
    for (let i = 0; i < contacts.length; i += 1) {
      const contact = contacts[i];
      if (!contact) continue;
      const mobileError = getMobileError(contact.mobile, contact.countryCode);
      if (mobileError) {
        showToast(`Contact row ${i + 1}: ${mobileError}.`, 'error');
        return;
      }
      if (!isValidLandline(contact.phone)) {
        showToast(
          `Contact row ${i + 1}: Phone number must contain 6 to 15 digits.`,
          'error'
        );
        return;
      }
      if (!isValidEmail(contact.email)) {
        showToast(
          `Contact row ${i + 1}: Please enter a valid email address.`,
          'error'
        );
        return;
      }
    }

    const payload: LeadCompany = {
      id: existingLead?.id ?? `lead-${Date.now()}`,
      domesticOverseas: values.country === 'INDIA' ? 'DOMESTIC' : 'OVERSEAS',
      createdDate:
        existingLead?.createdDate ?? new Date().toISOString().slice(0, 10),
      nextFollowupDate:
        existingLead?.nextFollowupDate ?? new Date().toISOString().slice(0, 10),
      ...values,
      contacts,
      progressUpdates,
      attachments,
      history: [
        ...(existingLead?.history ?? []),
        {
          id: `h-${Date.now()}`,
          field: 'RECORD',
          oldValue: existingLead ? 'UPDATED' : '',
          newValue: 'SAVED',
          changedBy: 'ADMIN',
          changedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
      ],
    };

    await saveLeadMutation.mutateAsync(payload);
    setHasSubChanges(false);
    setTabDirty(tabId, false);
    showToast(`Lead Company "${payload.companyName}" has been saved successfully.`);

    if (!existingLead) {
      reset({
        companyName: '',
        cargoType: 'GENERAL CARGO',
        serviceType: 'SEA FCL',
        website: '',
        leadSource: 'COLD CALL',
        prospect: 'HOT',
        applicableTo: ['Shipper'],
        salesContact: 'RAMSIVA',
        status: 'OPEN',
        companyProfile: '',
        address: '',
        city: '',
        state: '',
        country: 'INDIA',
        pinCode: '',
      });
      setContacts([
        {
          id: `lc-${Date.now()}`,
          name: '',
          designation: '',
          countryCode: '+91',
          mobile: '',
          phone: '',
          email: '',
          teamsId: '',
          keyPerson: true,
        },
      ]);
      setProgressUpdates([]);
      setAttachments([]);
      setActiveSubTab('MAIN');
    } else {
      reset(values);
    }
  };

  const addContactRow = (): void => {
    setHasSubChanges(true);
    setContacts((prev) => [
      ...prev,
      {
        id: `lc-${Date.now()}`,
        name: '',
        designation: '',
        countryCode: '+91',
        mobile: '',
        phone: '',
        email: '',
        teamsId: '',
        keyPerson: false,
      },
    ]);
  };

  const updateContact = <K extends keyof LeadContact>(
    id: string,
    key: K,
    val: LeadContact[K]
  ): void => {
    setHasSubChanges(true);
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [key]: val } : c))
    );
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-center justify-between bg-[var(--skin-banner)] px-4 py-2.5 text-white">
        <h2 className="text-xs font-bold tracking-wider">
          LEADCOMPANY DETAILS
        </h2>
        <span className="rounded bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
          {existingLead ? existingLead.status : 'NEW RECORD'}
        </span>
      </div>

      {/* 10-Field Header Form */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            COMPANY NAME <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register('companyName')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
          {errors.companyName ? (
            <p className="mt-1 text-[11px] text-red-600">
              {errors.companyName.message}
            </p>
          ) : null}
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
              className="rounded-lg bg-[var(--skin-banner)] px-2 text-white hover:opacity-90"
              title="Add Cargo Type"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            SERVICE TYPE
          </label>
          <select
            {...register('serviceType')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            {MASTER_OPTIONS.serviceTypes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            WEBSITE
          </label>
          <input
            type="url"
            {...register('website')}
            placeholder="https://company.com"
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
          {errors.website ? (
            <p className="mt-1 text-[11px] text-red-600">
              {errors.website.message}
            </p>
          ) : null}
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            LEAD SOURCE
          </label>
          <div className="flex gap-1">
            <select
              {...register('leadSource')}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            >
              {sourceOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setQuickAdd('source')}
              className="rounded-lg bg-[var(--skin-banner)] px-2 text-white hover:opacity-90"
              title="Add Lead Source"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            PROSPECT
          </label>
          <select
            {...register('prospect')}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            {MASTER_OPTIONS.prospects.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <Controller
          name="applicableTo"
          control={control}
          render={({ field }) => (
            <MultiSelectDropdown
              label="APPLICABLE TO"
              options={MASTER_OPTIONS.applicableTo}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />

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

        <div className="sm:col-span-2 lg:col-span-5">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            COMPANY PROFILE
          </label>
          <textarea
            rows={2}
            {...register('companyProfile')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-100 px-4 pt-2">
        {(
          ['MAIN', 'PROGRESS UPDATES', 'ATTACHMENTS', 'HISTORY'] as DetailTabKey[]
        ).map((tabKey) => (
          <button
            key={tabKey}
            type="button"
            onClick={() => setActiveSubTab(tabKey)}
            className={`rounded-t-lg px-4 py-2 text-xs font-bold transition-colors ${
              activeSubTab === tabKey
                ? 'bg-white text-[var(--skin-banner)] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tabKey}
          </button>
        ))}
      </div>

      <div className="p-4">
        {activeSubTab === 'MAIN' ? (
          <div className="space-y-5">
            {/* Address Details */}
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--skin-banner)]">
                Address Details
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div className="sm:col-span-2 lg:col-span-5">
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    ADDRESS
                  </label>
                  <textarea
                    rows={2}
                    {...register('address')}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    CITY
                  </label>
                  <input
                    type="text"
                    {...register('city')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    STATE
                  </label>
                  <input
                    type="text"
                    {...register('state')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    COUNTRY
                  </label>
                  <select
                    {...register('country')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {MASTER_OPTIONS.countries.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    PIN CODE
                  </label>
                  <input
                    type="text"
                    {...register('pinCode')}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  {errors.pinCode ? (
                    <p className="mt-1 text-[11px] text-red-600">
                      {errors.pinCode.message}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Inline Editable Contact Grid */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--skin-banner)]">
                  Contact Persons
                </h3>
                <button
                  type="button"
                  onClick={addContactRow}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--skin-banner)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
                >
                  <Plus className="h-3.5 w-3.5" />
                  ADD
                </button>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-[var(--skin-banner)] text-[10px] text-white">
                      <th className="px-2.5 py-2">DELETE</th>
                      <th className="px-2.5 py-2">NAME</th>
                      <th className="px-2.5 py-2">DESIGNATION</th>
                      <th className="px-2.5 py-2">MOBILE</th>
                      <th className="px-2.5 py-2">PHONE</th>
                      <th className="px-2.5 py-2">EMAIL</th>
                      <th className="px-2.5 py-2">TEAMS ID</th>
                      <th className="px-2.5 py-2 text-center">KEY PERSON</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {contacts.map((c) => {
                      const activeCode = c.countryCode?.trim() || '+91';
                      const mobileErr = getMobileError(c.mobile, activeCode);
                      const phoneInvalid = !isValidLandline(c.phone);
                      const emailInvalid = !isValidEmail(c.email);

                      return (
                      <tr key={c.id} className="align-top">
                        <td className="px-2 py-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setHasSubChanges(true);
                              setContacts((prev) =>
                                prev.filter((row) => row.id !== c.id)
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
                            value={c.name}
                            onChange={(e) =>
                              updateContact(c.id, 'name', e.target.value)
                            }
                            className="w-32 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={c.designation}
                            onChange={(e) =>
                              updateContact(c.id, 'designation', e.target.value)
                            }
                            className="w-28 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <div className="flex gap-1">
                            <select
                              value={activeCode}
                              onChange={(e) =>
                                updateContact(
                                  c.id,
                                  'countryCode',
                                  e.target.value
                                )
                              }
                              className="rounded border border-slate-300 bg-white px-1.5 py-1 text-xs"
                            >
                              <option value="+91">+91</option>
                              <option value="+1">+1</option>
                              <option value="+44">+44</option>
                              <option value="+971">+971</option>
                            </select>
                            <input
                              type="tel"
                              inputMode="numeric"
                              maxLength={activeCode === '+91' ? 10 : 15}
                              value={c.mobile}
                              onChange={(e) =>
                                updateContact(
                                  c.id,
                                  'mobile',
                                  e.target.value.replace(/\D/g, '')
                                )
                              }
                              placeholder={activeCode === '+91' ? '10 digits' : '7-15 digits'}
                              className={`w-28 rounded border px-2 py-1 text-xs focus:outline-none ${
                                mobileErr
                                  ? 'border-red-500 bg-red-50/40'
                                  : 'border-slate-300'
                              }`}
                            />
                          </div>
                          {mobileErr ? (
                            <p className="mt-0.5 text-[10px] font-medium text-red-600">
                              {mobileErr}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={15}
                            value={c.phone}
                            onChange={(e) =>
                              updateContact(
                                c.id,
                                'phone',
                                e.target.value.replace(/[^0-9+\s()-]/g, '')
                              )
                            }
                            className={`w-28 rounded border px-2 py-1 text-xs focus:outline-none ${
                              phoneInvalid
                                ? 'border-red-500 bg-red-50/40'
                                : 'border-slate-300'
                            }`}
                          />
                          {phoneInvalid ? (
                            <p className="mt-0.5 text-[10px] font-medium text-red-600">
                              6 to 15 digits
                            </p>
                          ) : null}
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="email"
                            value={c.email}
                            onChange={(e) =>
                              updateContact(c.id, 'email', e.target.value)
                            }
                            className={`w-40 rounded border px-2 py-1 text-xs focus:outline-none ${
                              emailInvalid
                                ? 'border-red-500 bg-red-50/40'
                                : 'border-slate-300'
                            }`}
                          />
                          {emailInvalid ? (
                            <p className="mt-0.5 text-[10px] font-medium text-red-600">
                              Invalid email
                            </p>
                          ) : null}
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={c.teamsId}
                            onChange={(e) =>
                              updateContact(c.id, 'teamsId', e.target.value)
                            }
                            className="w-36 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="px-2 py-1.5 text-center">
                          <input
                            type="checkbox"
                            checked={c.keyPerson}
                            onChange={(e) =>
                              updateContact(c.id, 'keyPerson', e.target.checked)
                            }
                            className="h-3.5 w-3.5"
                          />
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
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
          <HistoryAuditPanel entries={existingLead?.history ?? []} />
        ) : null}
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3">
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100">
          <Camera className="h-3.5 w-3.5" />
          UPLOAD BUSINESS CARD
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                showToast(`Business card "${f.name}" uploaded successfully.`);
              }
            }}
          />
        </label>

        <button
          type="submit"
          disabled={saveLeadMutation.isPending || !canSave}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--skin-banner)] px-4 py-1.5 text-xs font-bold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          {saveLeadMutation.isPending ? 'SAVING...' : 'SAVE'}
        </button>
      </div>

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
      <QuickAddModal
        isOpen={quickAdd === 'source'}
        title="Quick Add Lead Source"
        onClose={() => setQuickAdd(null)}
        onAdd={(val) => {
          setSourceOptions((prev) => (prev.includes(val) ? prev : [...prev, val]));
          setValue('leadSource', val, { shouldDirty: true });
          showToast(`Lead source "${val}" added to options.`);
        }}
      />
    </form>
  );
};
