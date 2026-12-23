import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { BadRequestError, NotFoundError } from '../utils/errors';

export interface ExportBookingQueryParams {
  bookingNo?: string;
  bookingRef?: string;
  shipmentType?: string;
  status?: string;
  originPort?: string;
  destinationPort?: string;
  shipper?: string;
  fromDate?: string;
  toDate?: string;
  consolEligible?: string;
  consolAgent?: string;
  consolMode?: string;
  consolRef?: string;
  financialYear?: string;
}

export interface ExportBlQueryParams {
  blNo?: string;
  fromDate?: string;
  toDate?: string;
  bookingNo?: string;
  bookingRef?: string;
  status?: string;
  blRef?: string;
  containerNo?: string;
  bookingFrom?: string;
  bookingTo?: string;
  blType?: string;
  companyType?: string;
  shipmentType?: string;
  financialYear?: string;
  orderBy?: string;
  orderDir?: string;
}

export interface ExportAwbQueryParams {
  awbNo?: string;
  fromDate?: string;
  toDate?: string;
  bookingNo?: string;
  bookingRef?: string;
  status?: string;
  awbRef?: string;
  awbType?: string;
  bookingFrom?: string;
  bookingTo?: string;
  companyType?: string;
  financialYear?: string;
  orderBy?: string;
  orderDir?: string;
}

export interface ExportConsolQueryParams {
  consolType?: string;
  fromDate?: string;
  toDate?: string;
  masterBookingNo?: string;
  houseBookingNo?: string;
  consolAgent?: string;
  originPort?: string;
  destinationPort?: string;
  status?: string;
  consolMode?: string;
  mblMawbNo?: string;
  orderBy?: string;
  orderDir?: string;
}

export interface ExportBillQueryParams {
  billNo?: string;
  bookingNo?: string;
  bookingRef?: string;
  status?: string;
  billFromDate?: string;
  billToDate?: string;
  bookingFromDate?: string;
  bookingToDate?: string;
  companyType?: string;
  companyName?: string;
  applicableTo?: string;
  financialYear?: string;
  containerNos?: string;
  billType?: string;
  shipmentType?: string;
  sbNo?: string;
  beNo?: string;
  hblNo?: string;
  mblNo?: string;
  invoiceNo?: string;
  hawbNo?: string;
  mawbNo?: string;
  orderBy?: string;
  orderDir?: string;
}

function containsFilter(value?: string): Prisma.StringFilter | undefined {
  const trimmed = value?.trim();
  return trimmed ? { contains: trimmed, mode: 'insensitive' } : undefined;
}

function csvInFilter(value?: string): Prisma.StringFilter | undefined {
  const items = (value ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length > 0 ? { in: items } : undefined;
}

function dateRangeFilter(from?: string, to?: string): Prisma.StringFilter | undefined {
  if (!from && !to) return undefined;
  return {
    ...(from ? { gte: from } : {}),
    ...(to ? { lte: to } : {}),
  };
}

function buildBookingOrder(orderBy?: string, orderDir?: string): Record<string, 'asc' | 'desc'> {
  const dir: 'asc' | 'desc' = orderDir?.toUpperCase() === 'ASC' ? 'asc' : 'desc';
  const allowed = new Set([
    'bookingNo',
    'bookingDate',
    'blNo',
    'awbNo',
    'billNo',
    'billDate',
    'status',
    'billStatus',
    'createdAt',
  ]);
  if (orderBy && allowed.has(orderBy)) {
    return { [orderBy]: dir };
  }
  return { createdAt: dir };
}

export class ExportService {
  // ─── EXPORT BOOKINGS ────────────────────────────────────────────────────────
  async listBookings(tenantId: string, query: ExportBookingQueryParams) {
    const where: Prisma.ExportBookingWhereInput = {
      tenantId,
      ...(containsFilter(query.bookingNo) ? { bookingNo: containsFilter(query.bookingNo) } : {}),
      ...(containsFilter(query.bookingRef) ? { bookingRef: containsFilter(query.bookingRef) } : {}),
      ...(query.shipmentType ? { shipmentType: query.shipmentType } : {}),
      ...(csvInFilter(query.status) ? { status: csvInFilter(query.status) } : {}),
      ...(containsFilter(query.originPort) ? { originPort: containsFilter(query.originPort) } : {}),
      ...(containsFilter(query.destinationPort)
        ? { destinationPort: containsFilter(query.destinationPort) }
        : {}),
      ...(containsFilter(query.shipper) ? { shipper: containsFilter(query.shipper) } : {}),
      ...(dateRangeFilter(query.fromDate, query.toDate)
        ? { bookingDate: dateRangeFilter(query.fromDate, query.toDate) }
        : {}),
      ...(query.consolEligible === 'true' ? { consolId: null } : {}),
      ...(containsFilter(query.consolAgent)
        ? { overseasAgent: containsFilter(query.consolAgent) }
        : {}),
      ...(query.consolMode ? { consolMode: query.consolMode } : {}),
      ...(query.financialYear ? { financialYear: query.financialYear } : {}),
    };

    return prisma.exportBooking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  async getBookingById(tenantId: string, id: string) {
    const booking = await prisma.exportBooking.findFirst({
      where: { id, tenantId },
    });
    if (!booking) {
      throw new NotFoundError('Export booking not found');
    }
    return booking;
  }

  async createBooking(tenantId: string, data: Record<string, unknown>, actorEmail?: string) {
    const count = await prisma.exportBooking.count({ where: { tenantId } });
    const generatedNo =
      typeof data.bookingNo === 'string' && data.bookingNo.trim()
        ? data.bookingNo.trim()
        : String(count + 1).padStart(3, '0');

    const historyEntry = {
      timestamp: new Date().toISOString(),
      action: 'CREATED',
      actor: actorEmail || 'SYSTEM',
      details: `Created ${String(data.shipmentType ?? 'EXPORT')} booking ${generatedNo}`,
    };

    return prisma.exportBooking.create({
      data: {
        ...(data as Prisma.ExportBookingUncheckedCreateInput),
        tenantId,
        bookingNo: generatedNo,
        subTabData: (data.subTabData as Prisma.InputJsonValue) ?? {},
        attachments: (data.attachments as Prisma.InputJsonValue) ?? [],
        history: [historyEntry],
      },
    });
  }

  async updateBooking(
    tenantId: string,
    id: string,
    data: Record<string, unknown>,
    actorEmail?: string
  ) {
    const existing = await this.getBookingById(tenantId, id);
    const existingHistory = Array.isArray(existing.history) ? existing.history : [];
    const nextHistory = [
      ...existingHistory,
      {
        timestamp: new Date().toISOString(),
        action: 'UPDATED',
        actor: actorEmail || 'SYSTEM',
        details: `Updated booking ${existing.bookingNo}`,
      },
    ];

    return prisma.exportBooking.update({
      where: { id: existing.id },
      data: {
        ...(data as Prisma.ExportBookingUncheckedUpdateInput),
        subTabData: (data.subTabData as Prisma.InputJsonValue) ?? existing.subTabData ?? {},
        attachments: (data.attachments as Prisma.InputJsonValue) ?? existing.attachments ?? [],
        history: nextHistory as Prisma.InputJsonValue,
      },
    });
  }

  async cloneBooking(tenantId: string, id: string, actorEmail?: string) {
    const existing = await this.getBookingById(tenantId, id);
    const count = await prisma.exportBooking.count({ where: { tenantId } });
    const nextNo = String(count + 1).padStart(3, '0');
    const today = new Date().toISOString().slice(0, 10);

    const {
      id: _id,
      createdAt: _c,
      updatedAt: _u,
      consolId: _consol,
      ...rest
    } = existing;

    return prisma.exportBooking.create({
      data: {
        ...rest,
        tenantId,
        bookingNo: nextNo,
        bookingDate: today,
        status: 'DRAFT',
        bookingRef: existing.bookingRef ? `${existing.bookingRef}-CLONE` : '',
        subTabData: (existing.subTabData as Prisma.InputJsonValue) ?? {},
        attachments: [],
        history: [
          {
            timestamp: new Date().toISOString(),
            action: 'CLONED',
            actor: actorEmail || 'SYSTEM',
            details: `Cloned from booking ${existing.bookingNo}`,
          },
        ],
      },
    });
  }

  // ─── BILL OF LADING ─────────────────────────────────────────────────────────
  async listBls(tenantId: string, query: ExportBlQueryParams) {
    const where: Prisma.ExportBillOfLadingWhereInput = {
      tenantId,
      ...(containsFilter(query.blNo) ? { blNo: containsFilter(query.blNo) } : {}),
      ...(containsFilter(query.bookingNo) ? { bookingNo: containsFilter(query.bookingNo) } : {}),
      ...(containsFilter(query.bookingRef) ? { bookingRef: containsFilter(query.bookingRef) } : {}),
      ...(csvInFilter(query.status) ? { status: csvInFilter(query.status) } : {}),
      ...(containsFilter(query.blRef) ? { blRef: containsFilter(query.blRef) } : {}),
      ...(containsFilter(query.containerNo) ? { containerNo: containsFilter(query.containerNo) } : {}),
      ...(query.blType ? { blType: query.blType } : {}),
      ...(query.companyType ? { companyType: query.companyType } : {}),
      ...(query.shipmentType ? { shipmentType: query.shipmentType } : {}),
      ...(query.financialYear ? { financialYear: query.financialYear } : {}),
      ...(dateRangeFilter(query.bookingFrom || query.fromDate, query.bookingTo || query.toDate)
        ? { bookingDate: dateRangeFilter(query.bookingFrom || query.fromDate, query.bookingTo || query.toDate) }
        : {}),
    };

    return prisma.exportBillOfLading.findMany({
      where,
      orderBy: buildBookingOrder(query.orderBy, query.orderDir),
      take: 200,
    });
  }

  async createBl(tenantId: string, data: Record<string, unknown>) {
    return prisma.exportBillOfLading.create({
      data: {
        ...(data as Prisma.ExportBillOfLadingUncheckedCreateInput),
        tenantId,
      },
    });
  }

  async toggleBlUnlock(tenantId: string, id: string) {
    const existing = await prisma.exportBillOfLading.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundError('Bill of Lading not found');
    return prisma.exportBillOfLading.update({
      where: { id: existing.id },
      data: { unlocked: !existing.unlocked },
    });
  }

  // ─── AIRWAY BILL ────────────────────────────────────────────────────────────
  async listAwbs(tenantId: string, query: ExportAwbQueryParams) {
    const where: Prisma.ExportAirwayBillWhereInput = {
      tenantId,
      ...(containsFilter(query.awbNo) ? { awbNo: containsFilter(query.awbNo) } : {}),
      ...(containsFilter(query.bookingNo) ? { bookingNo: containsFilter(query.bookingNo) } : {}),
      ...(containsFilter(query.bookingRef) ? { bookingRef: containsFilter(query.bookingRef) } : {}),
      ...(csvInFilter(query.status) ? { status: csvInFilter(query.status) } : {}),
      ...(containsFilter(query.awbRef) ? { awbRef: containsFilter(query.awbRef) } : {}),
      ...(query.awbType ? { awbType: query.awbType } : {}),
      ...(query.companyType ? { companyType: query.companyType } : {}),
      ...(query.financialYear ? { financialYear: query.financialYear } : {}),
      ...(dateRangeFilter(query.bookingFrom || query.fromDate, query.bookingTo || query.toDate)
        ? { bookingDate: dateRangeFilter(query.bookingFrom || query.fromDate, query.bookingTo || query.toDate) }
        : {}),
    };

    return prisma.exportAirwayBill.findMany({
      where,
      orderBy: buildBookingOrder(query.orderBy, query.orderDir),
      take: 200,
    });
  }

  async createAwb(tenantId: string, data: Record<string, unknown>) {
    return prisma.exportAirwayBill.create({
      data: {
        ...(data as Prisma.ExportAirwayBillUncheckedCreateInput),
        tenantId,
      },
    });
  }

  // ─── CONSOLIDATION ──────────────────────────────────────────────────────────
  async listConsolidations(tenantId: string, query: ExportConsolQueryParams) {
    const where: Prisma.ExportConsolidationWhereInput = {
      tenantId,
      ...(query.consolType ? { consolType: query.consolType } : {}),
      ...(containsFilter(query.masterBookingNo)
        ? { bookingNo: containsFilter(query.masterBookingNo) }
        : {}),
      ...(containsFilter(query.consolAgent)
        ? { consolAgent: containsFilter(query.consolAgent) }
        : {}),
      ...(containsFilter(query.originPort) ? { origin: containsFilter(query.originPort) } : {}),
      ...(containsFilter(query.destinationPort)
        ? { destination: containsFilter(query.destinationPort) }
        : {}),
      ...(csvInFilter(query.status) ? { status: csvInFilter(query.status) } : {}),
      ...(query.consolMode ? { consolMode: query.consolMode } : {}),
      ...(containsFilter(query.mblMawbNo) ? { mblMawbNo: containsFilter(query.mblMawbNo) } : {}),
      ...(dateRangeFilter(query.fromDate, query.toDate)
        ? { bookingDate: dateRangeFilter(query.fromDate, query.toDate) }
        : {}),
      ...(query.houseBookingNo?.trim()
        ? { houseBookingNos: { has: query.houseBookingNo.trim() } }
        : {}),
    };

    return prisma.exportConsolidation.findMany({
      where,
      orderBy: buildBookingOrder(query.orderBy, query.orderDir),
      take: 200,
    });
  }

  async createConsolidation(
    tenantId: string,
    payload: {
      bookingIds: string[];
      consolType?: string;
      consolAgent?: string;
      consolMode?: string;
      consolRef?: string;
      mblMawbNo?: string;
    }
  ) {
    const bookings = await prisma.exportBooking.findMany({
      where: {
        tenantId,
        id: { in: payload.bookingIds },
      },
    });

    if (bookings.length !== payload.bookingIds.length) {
      throw new NotFoundError('One or more selected bookings were not found');
    }

    const first = bookings[0];
    if (!first) {
      throw new NotFoundError('No bookings found to consolidate');
    }
    const mismatched = bookings.find(
      (b: (typeof bookings)[number]) =>
        b.originPort.toUpperCase() !== first.originPort.toUpperCase() ||
        b.destinationPort.toUpperCase() !== first.destinationPort.toUpperCase()
    );
    if (mismatched) {
      throw new BadRequestError(
        'Selected bookings must share the same Origin Port and Destination Port to consolidate',
        'CONSOLIDATION_MISMATCH'
      );
    }

    const count = await prisma.exportConsolidation.count({ where: { tenantId } });
    const masterBookingNo = String(count + 1).padStart(3, '0');
    const today = new Date().toISOString().slice(0, 10);

    const inferredType =
      payload.consolType ||
      (first.shipmentType.includes('AIR') ? 'EXP_AIR_CONSOL' : 'EXP_SEA_CONSOL');

    const consol = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const created = await tx.exportConsolidation.create({
        data: {
          tenantId,
          consolType: inferredType,
          bookingNo: masterBookingNo,
          bookingDate: today,
          bookingRef: payload.consolRef || first.bookingRef || '',
          houseBookingNos: bookings.map((b: (typeof bookings)[number]) => b.bookingNo),
          mblMawbNo: payload.mblMawbNo || '',
          consolAgent: payload.consolAgent || first.overseasAgent || first.forwarder || '',
          origin: first.originPort,
          destination: first.destinationPort,
          hblHawbNo: '',
          containerNo: '',
          consolMode: payload.consolMode || first.consolMode || 'CY/CY',
          consolRef: payload.consolRef || '',
          status: 'CONFIRMED',
        },
      });

      await tx.exportBooking.updateMany({
        where: { tenantId, id: { in: bookings.map((b: (typeof bookings)[number]) => b.id) } },
        data: { consol: true, consolId: created.id },
      });

      return created;
    });

    return consol;
  }

  // ─── BILLING ────────────────────────────────────────────────────────────────
  async listBills(tenantId: string, query: ExportBillQueryParams) {
    const where: Prisma.ExportBillWhereInput = {
      tenantId,
      ...(containsFilter(query.billNo) ? { billNo: containsFilter(query.billNo) } : {}),
      ...(containsFilter(query.bookingNo) ? { bookingNo: containsFilter(query.bookingNo) } : {}),
      ...(containsFilter(query.bookingRef) ? { bookingRef: containsFilter(query.bookingRef) } : {}),
      ...(csvInFilter(query.status) ? { billStatus: csvInFilter(query.status) } : {}),
      ...(dateRangeFilter(query.billFromDate, query.billToDate)
        ? { billDate: dateRangeFilter(query.billFromDate, query.billToDate) }
        : {}),
      ...(dateRangeFilter(query.bookingFromDate, query.bookingToDate)
        ? { bookingDate: dateRangeFilter(query.bookingFromDate, query.bookingToDate) }
        : {}),
      ...(query.companyType ? { companyType: query.companyType } : {}),
      ...(containsFilter(query.companyName) ? { billTo: containsFilter(query.companyName) } : {}),
      ...(csvInFilter(query.applicableTo)
        ? { applicableTo: csvInFilter(query.applicableTo) }
        : {}),
      ...(query.financialYear ? { financialYear: query.financialYear } : {}),
      ...(containsFilter(query.containerNos)
        ? { containerNos: containsFilter(query.containerNos) }
        : {}),
      ...(query.billType ? { billType: query.billType } : {}),
      ...(query.shipmentType ? { shipmentType: query.shipmentType } : {}),
      ...(containsFilter(query.sbNo) ? { sbNo: containsFilter(query.sbNo) } : {}),
      ...(containsFilter(query.beNo) ? { beNo: containsFilter(query.beNo) } : {}),
      ...(containsFilter(query.hblNo) ? { hblNo: containsFilter(query.hblNo) } : {}),
      ...(containsFilter(query.mblNo) ? { mblNo: containsFilter(query.mblNo) } : {}),
      ...(containsFilter(query.invoiceNo) ? { invoiceNo: containsFilter(query.invoiceNo) } : {}),
      ...(containsFilter(query.hawbNo) ? { hawbNo: containsFilter(query.hawbNo) } : {}),
      ...(containsFilter(query.mawbNo) ? { mawbNo: containsFilter(query.mawbNo) } : {}),
    };

    return prisma.exportBill.findMany({
      where,
      orderBy: buildBookingOrder(query.orderBy, query.orderDir),
      take: 200,
    });
  }

  async createBill(tenantId: string, data: Record<string, unknown>) {
    return prisma.exportBill.create({
      data: {
        ...(data as Prisma.ExportBillUncheckedCreateInput),
        tenantId,
      },
    });
  }

  async toggleBillUnlock(tenantId: string, id: string) {
    const existing = await prisma.exportBill.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundError('Export bill not found');
    return prisma.exportBill.update({
      where: { id: existing.id },
      data: { unlocked: !existing.unlocked },
    });
  }
}

export const exportService = new ExportService();
