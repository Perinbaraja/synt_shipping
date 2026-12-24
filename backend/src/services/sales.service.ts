import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { NotFoundError } from '../utils/errors';

const MAX_LIST_RESULTS = 200;

function parseCsvParam(value: unknown): string[] {
  if (typeof value !== 'string' || !value.trim()) {
    return [];
  }
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseSortDirection(value: unknown): 'asc' | 'desc' {
  return String(value).toUpperCase() === 'ASC' ? 'asc' : 'desc';
}

export interface LeadQueryParams {
  companyName?: string;
  salesContact?: string;
  domesticOverseas?: string;
  country?: string;
  prospect?: string;
  leadSource?: string;
  statuses?: string;
  cargoTypes?: string;
  serviceTypes?: string;
  createdFrom?: string;
  createdTo?: string;
  orderByField?: string;
  orderByDir?: string;
}

export interface EnquiryQueryParams {
  enquiryNo?: string;
  fromDate?: string;
  toDate?: string;
  company?: string;
  contactName?: string;
  shipmentType?: string;
  enquiryProspect?: string;
  quotationSent?: string;
  statuses?: string;
  financialYear?: string;
  orderByField?: string;
  orderByDir?: string;
}

export interface QuotationQueryParams {
  quotationNo?: string;
  fromDate?: string;
  toDate?: string;
  quotationRef?: string;
  contactName?: string;
  shipmentType?: string;
  shipmentTerm?: string;
  statuses?: string;
  customerType?: string;
  quotationType?: string;
  financialYear?: string;
  orderByField?: string;
  orderByDir?: string;
}

export interface CallActivityQueryParams {
  modules?: string;
  fromDate?: string;
  toDate?: string;
}

export interface ContractQueryParams {
  transactionType?: string;
  contractRef?: string;
  applicableTo?: string;
  extCompany?: string;
  statuses?: string;
}

class SalesService {
  async listLeads(tenantId: string, query: LeadQueryParams) {
    const statuses = parseCsvParam(query.statuses);
    const cargoTypes = parseCsvParam(query.cargoTypes);
    const serviceTypes = parseCsvParam(query.serviceTypes);

    const where: Prisma.LeadCompanyWhereInput = {
      tenantId,
      ...(query.companyName
        ? {
            companyName: {
              contains: query.companyName.trim(),
              mode: 'insensitive',
            },
          }
        : {}),
      ...(query.salesContact
        ? {
            salesContact: {
              contains: query.salesContact.trim(),
              mode: 'insensitive',
            },
          }
        : {}),
      ...(query.domesticOverseas && query.domesticOverseas !== 'ALL'
        ? { domesticOverseas: query.domesticOverseas }
        : {}),
      ...(query.country && query.country !== 'ALL'
        ? { country: query.country }
        : {}),
      ...(query.prospect && query.prospect !== 'ALL'
        ? { prospect: query.prospect }
        : {}),
      ...(query.leadSource && query.leadSource !== 'ALL'
        ? { leadSource: query.leadSource }
        : {}),
      ...(statuses.length > 0 ? { status: { in: statuses } } : {}),
      ...(cargoTypes.length > 0 ? { cargoType: { in: cargoTypes } } : {}),
      ...(serviceTypes.length > 0
        ? { serviceType: { in: serviceTypes } }
        : {}),
      ...(query.createdFrom || query.createdTo
        ? {
            createdDate: {
              ...(query.createdFrom ? { gte: query.createdFrom } : {}),
              ...(query.createdTo ? { lte: query.createdTo } : {}),
            },
          }
        : {}),
    };

    const allowedSortFields = new Set([
      'createdDate',
      'companyName',
      'prospect',
      'nextFollowupDate',
    ]);
    const sortField =
      query.orderByField && allowedSortFields.has(query.orderByField)
        ? query.orderByField
        : 'createdDate';
    const sortDir = parseSortDirection(query.orderByDir);

    return prisma.leadCompany.findMany({
      where,
      orderBy: { [sortField]: sortDir },
      take: MAX_LIST_RESULTS,
    });
  }

  async createLead(tenantId: string, data: Record<string, unknown>) {
    const { id: _ignored, ...rest } = data;
    return prisma.leadCompany.create({
      data: {
        ...(rest as Prisma.LeadCompanyUncheckedCreateInput),
        tenantId,
      },
    });
  }

  async bulkCreateLeads(
    tenantId: string,
    leads: Record<string, unknown>[]
  ): Promise<{ count: number }> {
    const rows = leads.map((item, leadIdx) => {
      const { id: _ignored, tenantId: _t, contacts, ...rest } = item;
      const normalizedContacts = Array.isArray(contacts)
        ? contacts.map((contact, cIdx) => {
            const c =
              contact && typeof contact === 'object'
                ? (contact as Record<string, unknown>)
                : {};
            return {
              id:
                typeof c.id === 'string' && c.id.trim()
                  ? c.id
                  : `c-${Date.now()}-${leadIdx}-${cIdx}`,
              name: String(c.name ?? ''),
              designation: String(c.designation ?? ''),
              countryCode: String(c.countryCode ?? c.mobileCountryCode ?? '+91'),
              mobile: String(c.mobile ?? ''),
              phone: String(c.phone ?? ''),
              email: String(c.email ?? ''),
              teamsId: String(c.teamsId ?? ''),
              keyPerson: Boolean(c.keyPerson ?? c.isKeyPerson),
            };
          })
        : [];

      return {
        ...(rest as Prisma.LeadCompanyCreateManyInput),
        contacts: normalizedContacts as Prisma.InputJsonValue,
        tenantId,
      };
    });

    const result = await prisma.leadCompany.createMany({
      data: rows,
    });
    return { count: result.count };
  }

  async updateLead(
    tenantId: string,
    id: string,
    data: Record<string, unknown>
  ) {
    const existing = await prisma.leadCompany.findFirst({
      where: { id, tenantId },
    });
    if (!existing) {
      throw new NotFoundError('Lead company not found', 'LEAD_NOT_FOUND');
    }
    const { id: _ignored, tenantId: _t, ...rest } = data;
    return prisma.leadCompany.update({
      where: { id },
      data: rest as Prisma.LeadCompanyUncheckedUpdateInput,
    });
  }

  async listEnquiries(tenantId: string, query: EnquiryQueryParams) {
    const statuses = parseCsvParam(query.statuses);

    const where: Prisma.EnquiryWhereInput = {
      tenantId,
      ...(query.enquiryNo
        ? {
            enquiryNo: {
              contains: query.enquiryNo.trim(),
              mode: 'insensitive',
            },
          }
        : {}),
      ...(query.company
        ? { company: { contains: query.company.trim(), mode: 'insensitive' } }
        : {}),
      ...(query.contactName
        ? {
            contactName: {
              contains: query.contactName.trim(),
              mode: 'insensitive',
            },
          }
        : {}),
      ...(query.shipmentType && query.shipmentType !== 'ALL'
        ? { shipmentType: query.shipmentType }
        : {}),
      ...(query.enquiryProspect && query.enquiryProspect !== 'ALL'
        ? { enquiryProspect: query.enquiryProspect }
        : {}),
      ...(query.quotationSent && query.quotationSent !== 'ALL'
        ? { quotationSent: query.quotationSent }
        : {}),
      ...(statuses.length > 0 ? { status: { in: statuses } } : {}),
      ...(query.financialYear ? { financialYear: query.financialYear } : {}),
      ...(query.fromDate || query.toDate
        ? {
            enquiryDate: {
              ...(query.fromDate ? { gte: query.fromDate } : {}),
              ...(query.toDate ? { lte: query.toDate } : {}),
            },
          }
        : {}),
    };

    const allowedSortFields = new Set(['enquiryDate', 'enquiryNo', 'company']);
    const sortField =
      query.orderByField && allowedSortFields.has(query.orderByField)
        ? query.orderByField
        : 'enquiryDate';
    const sortDir = parseSortDirection(query.orderByDir);

    return prisma.enquiry.findMany({
      where,
      orderBy: { [sortField]: sortDir },
      take: MAX_LIST_RESULTS,
    });
  }

  async createEnquiry(tenantId: string, data: Record<string, unknown>) {
    const { id: _ignored, ...rest } = data;
    return prisma.enquiry.create({
      data: {
        ...(rest as Prisma.EnquiryUncheckedCreateInput),
        tenantId,
      },
    });
  }

  async updateEnquiry(
    tenantId: string,
    id: string,
    data: Record<string, unknown>
  ) {
    const existing = await prisma.enquiry.findFirst({
      where: { id, tenantId },
    });
    if (!existing) {
      throw new NotFoundError('Enquiry not found', 'ENQUIRY_NOT_FOUND');
    }
    const { id: _ignored, tenantId: _t, ...rest } = data;
    return prisma.enquiry.update({
      where: { id },
      data: rest as Prisma.EnquiryUncheckedUpdateInput,
    });
  }

  async listQuotations(tenantId: string, query: QuotationQueryParams) {
    const statuses = parseCsvParam(query.statuses);

    const where: Prisma.QuotationWhereInput = {
      tenantId,
      ...(query.quotationNo
        ? {
            quotationNo: {
              contains: query.quotationNo.trim(),
              mode: 'insensitive',
            },
          }
        : {}),
      ...(query.quotationRef
        ? {
            quotationRef: {
              contains: query.quotationRef.trim(),
              mode: 'insensitive',
            },
          }
        : {}),
      ...(query.contactName
        ? {
            contactName: {
              contains: query.contactName.trim(),
              mode: 'insensitive',
            },
          }
        : {}),
      ...(query.shipmentType && query.shipmentType !== 'ALL'
        ? { shipmentType: query.shipmentType }
        : {}),
      ...(query.shipmentTerm && query.shipmentTerm !== 'ALL'
        ? { shipmentTerm: query.shipmentTerm }
        : {}),
      ...(statuses.length > 0 ? { status: { in: statuses } } : {}),
      ...(query.customerType && query.customerType !== 'ALL'
        ? { customerType: query.customerType }
        : {}),
      ...(query.quotationType && query.quotationType !== 'ALL'
        ? { quotationType: query.quotationType }
        : {}),
      ...(query.financialYear ? { financialYear: query.financialYear } : {}),
      ...(query.fromDate || query.toDate
        ? {
            quotationDate: {
              ...(query.fromDate ? { gte: query.fromDate } : {}),
              ...(query.toDate ? { lte: query.toDate } : {}),
            },
          }
        : {}),
    };

    const allowedSortFields = new Set([
      'quotationDate',
      'quotationNo',
      'company',
    ]);
    const sortField =
      query.orderByField && allowedSortFields.has(query.orderByField)
        ? query.orderByField
        : 'quotationDate';
    const sortDir = parseSortDirection(query.orderByDir);

    return prisma.quotation.findMany({
      where,
      orderBy: { [sortField]: sortDir },
      take: MAX_LIST_RESULTS,
    });
  }

  async createQuotation(tenantId: string, data: Record<string, unknown>) {
    const { id: _ignored, ...rest } = data;
    return prisma.quotation.create({
      data: {
        ...(rest as Prisma.QuotationUncheckedCreateInput),
        tenantId,
      },
    });
  }

  async updateQuotation(
    tenantId: string,
    id: string,
    data: Record<string, unknown>
  ) {
    const existing = await prisma.quotation.findFirst({
      where: { id, tenantId },
    });
    if (!existing) {
      throw new NotFoundError('Quotation not found', 'QUOTATION_NOT_FOUND');
    }
    const { id: _ignored, tenantId: _t, ...rest } = data;
    return prisma.quotation.update({
      where: { id },
      data: rest as Prisma.QuotationUncheckedUpdateInput,
    });
  }

  async listCallActivities(tenantId: string, query: CallActivityQueryParams) {
    const modules = parseCsvParam(query.modules).map((m) => m.toUpperCase());
    const includeModule = (name: string): boolean =>
      modules.length === 0 || modules.includes(name);

    const inDateRange = (dateStr: string): boolean => {
      if (!dateStr) return true;
      if (query.fromDate && dateStr < query.fromDate) return false;
      if (query.toDate && dateStr > query.toDate) return false;
      return true;
    };

    const [tableRows, leads, enquiries, quotations] = await Promise.all([
      prisma.callActivity.findMany({
        where: {
          tenantId,
          ...(modules.length > 0 ? { module: { in: modules } } : {}),
          ...(query.fromDate || query.toDate
            ? {
                callDate: {
                  ...(query.fromDate ? { gte: query.fromDate } : {}),
                  ...(query.toDate ? { lte: query.toDate } : {}),
                },
              }
            : {}),
        },
        orderBy: { callDate: 'desc' },
        take: MAX_LIST_RESULTS,
      }),
      includeModule('LEAD COMPANY')
        ? prisma.leadCompany.findMany({ where: { tenantId }, take: MAX_LIST_RESULTS })
        : Promise.resolve([]),
      includeModule('ENQUIRY')
        ? prisma.enquiry.findMany({ where: { tenantId }, take: MAX_LIST_RESULTS })
        : Promise.resolve([]),
      includeModule('QUOTATION')
        ? prisma.quotation.findMany({ where: { tenantId }, take: MAX_LIST_RESULTS })
        : Promise.resolve([]),
    ]);

    const parseUpdates = (raw: unknown): Array<Record<string, unknown>> =>
      Array.isArray(raw) ? (raw as Array<Record<string, unknown>>) : [];

    const derived: typeof tableRows = [];

    for (const l of leads) {
      const contacts = Array.isArray(l.contacts)
        ? (l.contacts as Array<Record<string, unknown>>)
        : [];
      const primary = contacts[0] ?? {};
      for (const u of parseUpdates(l.progressUpdates)) {
        const callDate = String(u.date ?? l.createdDate ?? '');
        if (!inDateRange(callDate)) continue;
        derived.push({
          id: `lead-pu-${l.id}-${String(u.id ?? callDate)}`,
          tenantId,
          module: 'LEAD COMPANY',
          name: l.companyName,
          contactPerson: String(primary.name ?? ''),
          mobile: String(primary.mobile ?? ''),
          designation: String(primary.designation ?? ''),
          prospect: l.prospect,
          city: l.city,
          country: l.country,
          salesContact: l.salesContact,
          callDate,
          createdBy: String(u.createdBy ?? 'ADMIN'),
          remarks: String(u.remarks ?? ''),
          followType: String(u.callType ?? ''),
          followupDate: String(u.nextFollowupDate ?? ''),
          nextAction: String(u.callType ?? ''),
          authorizationPerson: '',
          createdAt: l.updatedAt,
        });
      }
    }

    for (const e of enquiries) {
      for (const u of parseUpdates(e.progressUpdates)) {
        const callDate = String(u.date ?? e.enquiryDate ?? '');
        if (!inDateRange(callDate)) continue;
        derived.push({
          id: `enq-pu-${e.id}-${String(u.id ?? callDate)}`,
          tenantId,
          module: 'ENQUIRY',
          name: e.company,
          contactPerson: e.contactName,
          mobile: e.mobile,
          designation: e.designation,
          prospect: '',
          city: '',
          country: '',
          salesContact: e.salesContact,
          callDate,
          createdBy: String(u.createdBy ?? 'ADMIN'),
          remarks: String(u.remarks ?? ''),
          followType: String(u.callType ?? ''),
          followupDate: String(u.nextFollowupDate ?? ''),
          nextAction: String(u.callType ?? ''),
          authorizationPerson: '',
          createdAt: e.updatedAt,
        });
      }
    }

    for (const q of quotations) {
      for (const u of parseUpdates(q.progressUpdates)) {
        const callDate = String(u.date ?? q.quotationDate ?? '');
        if (!inDateRange(callDate)) continue;
        derived.push({
          id: `quo-pu-${q.id}-${String(u.id ?? callDate)}`,
          tenantId,
          module: 'QUOTATION',
          name: q.company,
          contactPerson: q.contactName,
          mobile: q.mobile,
          designation: q.designation,
          prospect: '',
          city: '',
          country: '',
          salesContact: q.salesContact,
          callDate,
          createdBy: String(u.createdBy ?? 'ADMIN'),
          remarks: String(u.remarks ?? ''),
          followType: String(u.callType ?? ''),
          followupDate: String(u.nextFollowupDate ?? ''),
          nextAction: String(u.callType ?? ''),
          authorizationPerson: '',
          createdAt: q.updatedAt,
        });
      }
    }

    return [...derived, ...tableRows]
      .sort((a, b) => b.callDate.localeCompare(a.callDate))
      .slice(0, MAX_LIST_RESULTS);
  }

  async listContracts(tenantId: string, query: ContractQueryParams) {
    const statuses = parseCsvParam(query.statuses);

    return prisma.contract.findMany({
      where: {
        tenantId,
        ...(query.transactionType && query.transactionType !== 'ALL'
          ? { transactionType: query.transactionType }
          : {}),
        ...(query.contractRef
          ? {
              contractRef: {
                contains: query.contractRef.trim(),
                mode: 'insensitive',
              },
            }
          : {}),
        ...(query.applicableTo && query.applicableTo !== 'ALL'
          ? { applicableTo: query.applicableTo }
          : {}),
        ...(query.extCompany
          ? {
              extCompany: {
                contains: query.extCompany.trim(),
                mode: 'insensitive',
              },
            }
          : {}),
        ...(statuses.length > 0 ? { status: { in: statuses } } : {}),
      },
      orderBy: { fromDate: 'desc' },
      take: MAX_LIST_RESULTS,
    });
  }

  async createContract(tenantId: string, data: Record<string, unknown>) {
    const { id: _ignored, ...rest } = data;
    return prisma.contract.create({
      data: {
        ...(rest as Prisma.ContractUncheckedCreateInput),
        tenantId,
      },
    });
  }

  async updateContract(
    tenantId: string,
    id: string,
    data: Record<string, unknown>
  ) {
    const existing = await prisma.contract.findFirst({
      where: { id, tenantId },
    });
    if (!existing) {
      throw new NotFoundError('Contract not found', 'CONTRACT_NOT_FOUND');
    }
    const { id: _ignored, tenantId: _t, ...rest } = data;
    return prisma.contract.update({
      where: { id },
      data: rest as Prisma.ContractUncheckedUpdateInput,
    });
  }

  async getDashboardSalesQueue(
    tenantId: string,
    queueKey: string,
    financialYear: string
  ): Promise<Record<string, unknown>[]> {
    const today = new Date().toISOString().slice(0, 10);

    switch (queueKey) {
      case 'upcoming-followups':
      case 'expired-followups': {
        const isUpcoming = queueKey === 'upcoming-followups';
        const dateFilter = isUpcoming ? { gte: today } : { lt: today, not: '' };

        const [callRows, leadRows, enquiryRows, quotationRows] =
          await Promise.all([
            prisma.callActivity.findMany({
              where: { tenantId, followupDate: dateFilter },
              orderBy: { followupDate: isUpcoming ? 'asc' : 'desc' },
              take: 50,
            }),
            prisma.leadCompany.findMany({
              where: { tenantId, nextFollowupDate: dateFilter },
              orderBy: { nextFollowupDate: isUpcoming ? 'asc' : 'desc' },
              select: {
                id: true,
                companyName: true,
                leadSource: true,
                salesContact: true,
                createdDate: true,
                nextFollowupDate: true,
                prospect: true,
                status: true,
                contacts: true,
                progressUpdates: true,
              },
              take: 50,
            }),
            prisma.enquiry.findMany({
              where: { tenantId, financialYear },
              orderBy: { updatedAt: 'desc' },
              select: {
                id: true,
                enquiryNo: true,
                enquiryDate: true,
                company: true,
                contactName: true,
                email: true,
                mobile: true,
                status: true,
                progressUpdates: true,
              },
              take: 50,
            }),
            prisma.quotation.findMany({
              where: { tenantId, financialYear },
              orderBy: { updatedAt: 'desc' },
              select: {
                id: true,
                quotationNo: true,
                quotationDate: true,
                company: true,
                contactName: true,
                email: true,
                mobile: true,
                status: true,
                progressUpdates: true,
              },
              take: 50,
            }),
          ]);

        const matchesDate = (dateStr: string): boolean => {
          if (!dateStr) return false;
          return isUpcoming ? dateStr >= today : dateStr < today;
        };

        const items: Record<string, unknown>[] = [];

        callRows.forEach((r) => {
          items.push({
            id: r.id,
            recordId: r.id,
            targetModuleKey: 'SALES_CALL_ACTIVITY',
            module: r.module,
            followupDetails: r.name,
            followType: r.followType,
            contactPerson: r.contactPerson,
            contactPersonEmail: '',
            contactPersonMobile: r.mobile,
            callDate: r.callDate,
            inTime: '',
            outTime: '',
            nextFollowupDate: r.followupDate,
            callActivity: r.remarks,
            nextAction: r.nextAction,
          });
        });

        leadRows.forEach((l) => {
          const contacts = Array.isArray(l.contacts)
            ? (l.contacts as Record<string, unknown>[])
            : [];
          const primaryContact =
            contacts.find((c) => Boolean(c.keyPerson)) ?? contacts[0] ?? {};
          const updates = Array.isArray(l.progressUpdates)
            ? (l.progressUpdates as Record<string, unknown>[])
            : [];
          const latestUpdate = updates[0];

          items.push({
            id: `lead-${l.id}`,
            recordId: l.id,
            targetModuleKey: 'LEADCOMPANY_DETAIL',
            module: 'LEAD COMPANY',
            followupDetails: l.companyName,
            followType: String(latestUpdate?.callType ?? l.leadSource ?? 'FOLLOWUP'),
            contactPerson: String(primaryContact.name ?? l.salesContact ?? ''),
            contactPersonEmail: String(primaryContact.email ?? ''),
            contactPersonMobile: String(primaryContact.mobile ?? ''),
            callDate: String(latestUpdate?.date ?? l.createdDate ?? ''),
            inTime: '',
            outTime: '',
            nextFollowupDate: l.nextFollowupDate,
            callActivity: String(latestUpdate?.remarks ?? l.prospect ?? ''),
            nextAction: String(l.status ?? 'OPEN'),
          });
        });

        enquiryRows.forEach((e) => {
          const updates = Array.isArray(e.progressUpdates)
            ? (e.progressUpdates as Record<string, unknown>[])
            : [];
          updates.forEach((u, idx) => {
            const nextDate = String(u.nextFollowupDate ?? '').trim();
            if (!matchesDate(nextDate)) return;
            items.push({
              id: `enq-${e.id}-${idx}`,
              recordId: e.id,
              targetModuleKey: 'ENQUIRY_DETAIL',
              module: 'ENQUIRY',
              followupDetails: `${e.enquiryNo} - ${e.company}`,
              followType: String(u.callType ?? 'CALL'),
              contactPerson: e.contactName,
              contactPersonEmail: e.email,
              contactPersonMobile: e.mobile,
              callDate: String(u.date ?? e.enquiryDate),
              inTime: '',
              outTime: '',
              nextFollowupDate: nextDate,
              callActivity: String(u.remarks ?? ''),
              nextAction: e.status,
            });
          });
        });

        quotationRows.forEach((q) => {
          const updates = Array.isArray(q.progressUpdates)
            ? (q.progressUpdates as Record<string, unknown>[])
            : [];
          updates.forEach((u, idx) => {
            const nextDate = String(u.nextFollowupDate ?? '').trim();
            if (!matchesDate(nextDate)) return;
            items.push({
              id: `qtn-${q.id}-${idx}`,
              recordId: q.id,
              targetModuleKey: 'QUOTATION_DETAIL',
              module: 'QUOTATION',
              followupDetails: `${q.quotationNo} - ${q.company}`,
              followType: String(u.callType ?? 'CALL'),
              contactPerson: q.contactName,
              contactPersonEmail: q.email,
              contactPersonMobile: q.mobile,
              callDate: String(u.date ?? q.quotationDate),
              inTime: '',
              outTime: '',
              nextFollowupDate: nextDate,
              callActivity: String(u.remarks ?? ''),
              nextAction: q.status,
            });
          });
        });

        items.sort((a, b) => {
          const da = String(a.nextFollowupDate ?? '');
          const db = String(b.nextFollowupDate ?? '');
          return isUpcoming ? da.localeCompare(db) : db.localeCompare(da);
        });

        return items.slice(0, 50);
      }
      case 'enquiry-upcoming-cutoff':
      case 'enquiry-expired-cutoff': {
        const rows = await prisma.enquiry.findMany({
          where: {
            tenantId,
            financialYear,
            cutoffDate:
              queueKey === 'enquiry-upcoming-cutoff'
                ? { gte: today }
                : { lt: today, not: '' },
          },
          select: {
            id: true,
            enquiryNo: true,
            enquiryDate: true,
            company: true,
            cutoffDate: true,
            contactName: true,
            email: true,
            mobile: true,
          },
          take: 50,
        });
        return rows.map((e) => ({
          id: e.id,
          recordId: e.id,
          targetModuleKey: 'ENQUIRY_DETAIL',
          enquiryNo: e.enquiryNo,
          enquiryDate: e.enquiryDate,
          customerName: e.company,
          enquiryCutoffDate: e.cutoffDate,
          contactPerson: e.contactName,
          contactPersonEmail: e.email,
          contactPersonMobile: e.mobile,
        }));
      }
      case 'enquiry-pending-quote': {
        const rows = await prisma.enquiry.findMany({
          where: { tenantId, financialYear, quotationSent: 'NO' },
          select: {
            id: true,
            enquiryNo: true,
            enquiryDate: true,
            company: true,
            branch: true,
            enquiryProspect: true,
            shipmentType: true,
            originPort: true,
            destinationPort: true,
          },
          take: 50,
        });
        return rows.map((e) => ({
          id: e.id,
          recordId: e.id,
          targetModuleKey: 'ENQUIRY_DETAIL',
          enquiryNo: e.enquiryNo,
          enquiryDate: e.enquiryDate,
          customer: e.company,
          branch: e.branch,
          prospect: e.enquiryProspect,
          shipmentDetails: `${e.shipmentType} | ${e.originPort} -> ${e.destinationPort}`,
        }));
      }
      case 'quotations-in-progress':
      case 'quotation-pending-approval':
      case 'quotation-pending-finalize': {
        const rows = await prisma.quotation.findMany({
          where: { tenantId, financialYear },
          select: {
            id: true,
            quotationNo: true,
            quotationDate: true,
            shipmentType: true,
            company: true,
            branch: true,
            originPort: true,
            destinationPort: true,
          },
          take: 50,
        });
        return rows.map((q) => ({
          id: q.id,
          recordId: q.id,
          targetModuleKey: 'QUOTATION_DETAIL',
          quotationNo: q.quotationNo,
          quotationDate: q.quotationDate,
          enquiryNo: '',
          versionNo: 'V1',
          versionDate: q.quotationDate,
          amount: '0.00',
          shipmentType: q.shipmentType,
          customer: q.company,
          branch: q.branch,
          origin: q.originPort,
          destination: q.destinationPort,
          shipmentDetails: `${q.shipmentType} | ${q.originPort} -> ${q.destinationPort}`,
        }));
      }
      default:
        return [];
    }
  }

  async getAllDashboardSalesQueues(
    tenantId: string,
    financialYear: string
  ): Promise<Record<string, Record<string, unknown>[]>> {
    const today = new Date().toISOString().slice(0, 10);

    const [callRows, leadRows, enquiryRows, quotationRows] = await Promise.all([
      prisma.callActivity.findMany({
        where: { tenantId, followupDate: { not: '' } },
        take: 100,
      }),
      prisma.leadCompany.findMany({
        where: { tenantId, nextFollowupDate: { not: '' } },
        select: {
          id: true,
          companyName: true,
          leadSource: true,
          salesContact: true,
          createdDate: true,
          nextFollowupDate: true,
          prospect: true,
          status: true,
          contacts: true,
          progressUpdates: true,
        },
        take: 100,
      }),
      prisma.enquiry.findMany({
        where: { tenantId, financialYear },
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          enquiryNo: true,
          enquiryDate: true,
          cutoffDate: true,
          company: true,
          branch: true,
          contactName: true,
          email: true,
          mobile: true,
          enquiryProspect: true,
          quotationSent: true,
          shipmentType: true,
          originPort: true,
          destinationPort: true,
          status: true,
          progressUpdates: true,
        },
        take: 100,
      }),
      prisma.quotation.findMany({
        where: { tenantId, financialYear },
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          quotationNo: true,
          quotationDate: true,
          shipmentType: true,
          company: true,
          branch: true,
          contactName: true,
          email: true,
          mobile: true,
          originPort: true,
          destinationPort: true,
          status: true,
          progressUpdates: true,
        },
        take: 100,
      }),
    ]);

    const upcomingFollowups: Record<string, unknown>[] = [];
    const expiredFollowups: Record<string, unknown>[] = [];

    const pushFollowup = (dateStr: string, item: Record<string, unknown>) => {
      if (!dateStr) return;
      if (dateStr >= today) upcomingFollowups.push(item);
      else expiredFollowups.push(item);
    };

    callRows.forEach((r) => {
      pushFollowup(r.followupDate, {
        id: r.id,
        recordId: r.id,
        targetModuleKey: 'SALES_CALL_ACTIVITY',
        module: r.module,
        followupDetails: r.name,
        followType: r.followType,
        contactPerson: r.contactPerson,
        contactPersonEmail: '',
        contactPersonMobile: r.mobile,
        callDate: r.callDate,
        inTime: '',
        outTime: '',
        nextFollowupDate: r.followupDate,
        callActivity: r.remarks,
        nextAction: r.nextAction,
      });
    });

    leadRows.forEach((l) => {
      const contacts = Array.isArray(l.contacts)
        ? (l.contacts as Record<string, unknown>[])
        : [];
      const primaryContact =
        contacts.find((c) => Boolean(c.keyPerson)) ?? contacts[0] ?? {};
      const updates = Array.isArray(l.progressUpdates)
        ? (l.progressUpdates as Record<string, unknown>[])
        : [];
      const latestUpdate = updates[0];

      pushFollowup(l.nextFollowupDate, {
        id: `lead-${l.id}`,
        recordId: l.id,
        targetModuleKey: 'LEADCOMPANY_DETAIL',
        module: 'LEAD COMPANY',
        followupDetails: l.companyName,
        followType: String(latestUpdate?.callType ?? l.leadSource ?? 'FOLLOWUP'),
        contactPerson: String(primaryContact.name ?? l.salesContact ?? ''),
        contactPersonEmail: String(primaryContact.email ?? ''),
        contactPersonMobile: String(primaryContact.mobile ?? ''),
        callDate: String(latestUpdate?.date ?? l.createdDate ?? ''),
        inTime: '',
        outTime: '',
        nextFollowupDate: l.nextFollowupDate,
        callActivity: String(latestUpdate?.remarks ?? l.prospect ?? ''),
        nextAction: String(l.status ?? 'OPEN'),
      });
    });

    enquiryRows.forEach((e) => {
      const updates = Array.isArray(e.progressUpdates)
        ? (e.progressUpdates as Record<string, unknown>[])
        : [];
      updates.forEach((u, idx) => {
        const nextDate = String(u.nextFollowupDate ?? '').trim();
        pushFollowup(nextDate, {
          id: `enq-${e.id}-${idx}`,
          recordId: e.id,
          targetModuleKey: 'ENQUIRY_DETAIL',
          module: 'ENQUIRY',
          followupDetails: `${e.enquiryNo} - ${e.company}`,
          followType: String(u.callType ?? 'CALL'),
          contactPerson: e.contactName,
          contactPersonEmail: e.email,
          contactPersonMobile: e.mobile,
          callDate: String(u.date ?? e.enquiryDate),
          inTime: '',
          outTime: '',
          nextFollowupDate: nextDate,
          callActivity: String(u.remarks ?? ''),
          nextAction: e.status,
        });
      });
    });

    quotationRows.forEach((q) => {
      const updates = Array.isArray(q.progressUpdates)
        ? (q.progressUpdates as Record<string, unknown>[])
        : [];
      updates.forEach((u, idx) => {
        const nextDate = String(u.nextFollowupDate ?? '').trim();
        pushFollowup(nextDate, {
          id: `qtn-${q.id}-${idx}`,
          recordId: q.id,
          targetModuleKey: 'QUOTATION_DETAIL',
          module: 'QUOTATION',
          followupDetails: `${q.quotationNo} - ${q.company}`,
          followType: String(u.callType ?? 'CALL'),
          contactPerson: q.contactName,
          contactPersonEmail: q.email,
          contactPersonMobile: q.mobile,
          callDate: String(u.date ?? q.quotationDate),
          inTime: '',
          outTime: '',
          nextFollowupDate: nextDate,
          callActivity: String(u.remarks ?? ''),
          nextAction: q.status,
        });
      });
    });

    upcomingFollowups.sort((a, b) =>
      String(a.nextFollowupDate ?? '').localeCompare(String(b.nextFollowupDate ?? ''))
    );
    expiredFollowups.sort((a, b) =>
      String(b.nextFollowupDate ?? '').localeCompare(String(a.nextFollowupDate ?? ''))
    );

    const enquiryUpcomingCutoff = enquiryRows
      .filter((e) => e.cutoffDate && e.cutoffDate >= today)
      .slice(0, 50)
      .map((e) => ({
        id: e.id,
        recordId: e.id,
        targetModuleKey: 'ENQUIRY_DETAIL',
        enquiryNo: e.enquiryNo,
        enquiryDate: e.enquiryDate,
        customerName: e.company,
        enquiryCutoffDate: e.cutoffDate,
        contactPerson: e.contactName,
        contactPersonEmail: e.email,
        contactPersonMobile: e.mobile,
      }));

    const enquiryExpiredCutoff = enquiryRows
      .filter((e) => e.cutoffDate && e.cutoffDate < today)
      .slice(0, 50)
      .map((e) => ({
        id: e.id,
        recordId: e.id,
        targetModuleKey: 'ENQUIRY_DETAIL',
        enquiryNo: e.enquiryNo,
        enquiryDate: e.enquiryDate,
        customerName: e.company,
        enquiryCutoffDate: e.cutoffDate,
        contactPerson: e.contactName,
        contactPersonEmail: e.email,
        contactPersonMobile: e.mobile,
      }));

    const enquiryPendingQuote = enquiryRows
      .filter((e) => e.quotationSent === 'NO')
      .slice(0, 50)
      .map((e) => ({
        id: e.id,
        recordId: e.id,
        targetModuleKey: 'ENQUIRY_DETAIL',
        enquiryNo: e.enquiryNo,
        enquiryDate: e.enquiryDate,
        customer: e.company,
        branch: e.branch,
        prospect: e.enquiryProspect,
        shipmentDetails: `${e.shipmentType} | ${e.originPort} -> ${e.destinationPort}`,
      }));

    const mappedQuotations = quotationRows.slice(0, 50).map((q) => ({
      id: q.id,
      recordId: q.id,
      targetModuleKey: 'QUOTATION_DETAIL',
      quotationNo: q.quotationNo,
      quotationDate: q.quotationDate,
      enquiryNo: '',
      versionNo: 'V1',
      versionDate: q.quotationDate,
      amount: '0.00',
      shipmentType: q.shipmentType,
      customer: q.company,
      branch: q.branch,
      origin: q.originPort,
      destination: q.destinationPort,
      shipmentDetails: `${q.shipmentType} | ${q.originPort} -> ${q.destinationPort}`,
    }));

    return {
      'sales/upcoming-followups': upcomingFollowups.slice(0, 50),
      'sales/expired-followups': expiredFollowups.slice(0, 50),
      'sales/enquiry-upcoming-cutoff': enquiryUpcomingCutoff,
      'sales/enquiry-expired-cutoff': enquiryExpiredCutoff,
      'sales/enquiry-pending-quote': enquiryPendingQuote,
      'sales/quotations-in-progress': mappedQuotations,
      'sales/quotation-pending-approval': mappedQuotations,
      'sales/quotation-pending-finalize': mappedQuotations,
    };
  }

  async updateQuotationStatus(
    tenantId: string,
    id: string,
    status: string
  ) {
    const existing = await prisma.quotation.findFirst({
      where: { id, tenantId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundError('Quotation not found', 'QUOTATION_NOT_FOUND');
    }
    return prisma.quotation.update({
      where: { id },
      data: { status },
      select: { id: true, quotationNo: true, status: true },
    });
  }

  async quickSearch(
    tenantId: string,
    params: { q?: string; searchBy?: string; financialYear?: string }
  ) {
    const q = (params.q ?? '').trim();
    const searchBy = (params.searchBy ?? '').toLowerCase();
    const fy = params.financialYear?.trim();

    if (!q) {
      return [];
    }

    const searchLeads =
      !searchBy ||
      searchBy.includes('lead') ||
      searchBy.includes('shipper') ||
      searchBy.includes('consignee') ||
      searchBy.includes('party');
    const searchEnquiries =
      !searchBy || searchBy.includes('enquiry') || searchBy.includes('booking') || searchBy.includes('party');
    const searchQuotations =
      !searchBy || searchBy.includes('quotation') || searchBy.includes('booking') || searchBy.includes('party');
    const searchContracts =
      !searchBy || searchBy.includes('contract') || searchBy.includes('party');

    const [leads, enquiries, quotations, contracts] = await Promise.all([
      searchLeads
        ? prisma.leadCompany.findMany({
            where: {
              tenantId,
              OR: [
                { companyName: { contains: q, mode: 'insensitive' } },
                { city: { contains: q, mode: 'insensitive' } },
                { salesContact: { contains: q, mode: 'insensitive' } },
                { leadSource: { contains: q, mode: 'insensitive' } },
              ],
            },
            orderBy: { updatedAt: 'desc' },
            take: 15,
          })
        : Promise.resolve([]),
      searchEnquiries
        ? prisma.enquiry.findMany({
            where: {
              tenantId,
              ...(fy ? { financialYear: fy } : {}),
              OR: [
                { enquiryNo: { contains: q, mode: 'insensitive' } },
                { company: { contains: q, mode: 'insensitive' } },
                { contactName: { contains: q, mode: 'insensitive' } },
                { originPort: { contains: q, mode: 'insensitive' } },
                { destinationPort: { contains: q, mode: 'insensitive' } },
              ],
            },
            orderBy: { updatedAt: 'desc' },
            take: 15,
          })
        : Promise.resolve([]),
      searchQuotations
        ? prisma.quotation.findMany({
            where: {
              tenantId,
              ...(fy ? { financialYear: fy } : {}),
              OR: [
                { quotationNo: { contains: q, mode: 'insensitive' } },
                { quotationRef: { contains: q, mode: 'insensitive' } },
                { company: { contains: q, mode: 'insensitive' } },
                { contactName: { contains: q, mode: 'insensitive' } },
                { originPort: { contains: q, mode: 'insensitive' } },
                { destinationPort: { contains: q, mode: 'insensitive' } },
              ],
            },
            orderBy: { updatedAt: 'desc' },
            take: 15,
          })
        : Promise.resolve([]),
      searchContracts
        ? prisma.contract.findMany({
            where: {
              tenantId,
              OR: [
                { contractRef: { contains: q, mode: 'insensitive' } },
                { internalCompany: { contains: q, mode: 'insensitive' } },
                { extCompany: { contains: q, mode: 'insensitive' } },
                { origin: { contains: q, mode: 'insensitive' } },
                { destination: { contains: q, mode: 'insensitive' } },
              ],
            },
            orderBy: { updatedAt: 'desc' },
            take: 15,
          })
        : Promise.resolve([]),
    ]);

    return [
      ...enquiries.map((e) => ({
        id: e.id,
        entityType: 'ENQUIRY' as const,
        moduleKey: 'ENQUIRY_DETAIL' as const,
        referenceNo: e.enquiryNo,
        title: e.company,
        subtitle: `${e.shipmentType} | ${e.originPort || '-'} -> ${e.destinationPort || '-'}`,
        status: e.status,
        date: e.enquiryDate,
      })),
      ...quotations.map((qt) => ({
        id: qt.id,
        entityType: 'QUOTATION' as const,
        moduleKey: 'QUOTATION_DETAIL' as const,
        referenceNo: qt.quotationNo,
        title: qt.company,
        subtitle: `${qt.shipmentType} | ${qt.originPort} -> ${qt.destinationPort}`,
        status: qt.status,
        date: qt.quotationDate,
      })),
      ...leads.map((l) => ({
        id: l.id,
        entityType: 'LEAD' as const,
        moduleKey: 'LEADCOMPANY_DETAIL' as const,
        referenceNo: l.companyName,
        title: l.companyName,
        subtitle: `${l.city || '-'}, ${l.country} | ${l.salesContact || 'Unassigned'}`,
        status: l.status,
        date: l.createdDate,
      })),
      ...contracts.map((c) => ({
        id: c.id,
        entityType: 'CONTRACT' as const,
        moduleKey: 'CONTRACT_DETAIL' as const,
        referenceNo: c.contractRef,
        title: c.extCompany,
        subtitle: `${c.transactionType} | ${c.internalCompany} (${c.fromDate} to ${c.toDate})`,
        status: c.status,
        date: c.fromDate,
      })),
    ];
  }
}

export const salesService = new SalesService();
