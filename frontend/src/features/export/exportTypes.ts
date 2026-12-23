export type ExportShipmentType =
  | 'EXP_SEA_FCL'
  | 'EXP_SEA_LCL'
  | 'EXP_AIR'
  | 'EXP_OTHERS'
  | 'CROSS_COUNTRY_EXP_FCL'
  | 'CROSS_COUNTRY_EXP_LCL'
  | 'CROSS_COUNTRY_EXP_AIR';

export interface ExportBookingRecord {
  id: string;
  shipmentType: string;
  bookingNo: string;
  bookingDate: string;
  status: string;
  bookingRef: string;
  placeOfReceipt: string;
  originPort: string;
  destinationPort: string;
  placeOfDelivery: string;
  bookingParty: string;
  salesContact: string;
  customerCare: string;

  shipper: string;
  shipperBranch: string;
  shipperPo: string;
  consignee: string;
  consigneeBranch: string;
  consigneeRef: string;
  forwarder: string;
  forwarderInternal: boolean;
  forwarderRef: string;
  cha: string;
  chaInternal: boolean;
  chaRef: string;
  transporter: string;
  transporterRef: string;
  liner: string;
  linerBranch: string;
  linerRef: string;
  coloader: string;
  coloaderBranch: string;
  coloaderRef: string;
  notifyParty: string;
  notifyPartyRef: string;
  overseasAgent: string;
  overseasAgentRef: string;
  cfs: string;
  refBooking: string;
  moreParties: boolean;
  icd: boolean;

  vesselName: string;
  voyageNo: string;
  rotationNo: string;
  vesselCutOffDate: string;
  cargoCutOffDate: string;
  vesselArrival: string;
  linerBkgNo: string;
  linerBkgDate: string;
  agentApprovedDate: string;

  packageDetails: string;
  noOfPackages: number;
  packageType: string;
  cargoType: string;
  grossWt: number;
  netWt: number;
  wtUnit: string;
  volumeCbm: number;
  freightPaymentMode: string;
  natureOfContract: string;
  cargoReceivedDate: string;
  noOfContainer: number;
  stuffingType: string;
  blType: string;
  consolMode: string;
  consol: boolean;
  dgCargo: boolean;

  remarks: string;
  commodity: string;
  financialYear: string;
  consolId?: string | null;
  subTabData?: Record<string, unknown>;
  attachments?: Array<{ name: string; size?: number; uploadedAt?: string }>;
  history?: Array<{ timestamp: string; action: string; actor: string; details: string }>;
}

export interface ExportBlRecord {
  id: string;
  blNo: string;
  bookingNo: string;
  shipmentType: string;
  bookingRef: string;
  blRef: string;
  bookingDate: string;
  blType: string;
  shipper: string;
  consignee: string;
  containerNo: string;
  companyType: string;
  status: string;
  unlocked: boolean;
  financialYear: string;
  remarks: string;
}

export interface ExportAwbRecord {
  id: string;
  awbNo: string;
  bookingNo: string;
  bookingRef: string;
  awbRef: string;
  bookingDate: string;
  awbType: string;
  shipper: string;
  consignee: string;
  companyType: string;
  status: string;
  financialYear: string;
  remarks: string;
}

export interface ExportConsolRecord {
  id: string;
  consolType: string;
  bookingNo: string;
  bookingDate: string;
  bookingRef: string;
  houseBookingNos: string[];
  mblMawbNo: string;
  consolAgent: string;
  origin: string;
  destination: string;
  hblHawbNo: string;
  containerNo: string;
  consolMode: string;
  consolRef: string;
  status: string;
}

export interface ExportBillRecord {
  id: string;
  billNo: string;
  billDate: string;
  billTo: string;
  billType: string;
  billStatus: string;
  unlocked: boolean;
  bookingNo: string;
  bookingRef: string;
  bookingDate: string;
  shipmentType: string;
  companyType: string;
  applicableTo: string;
  containerNos: string;
  sbNo: string;
  beNo: string;
  hblNo: string;
  mblNo: string;
  invoiceNo: string;
  hawbNo: string;
  mawbNo: string;
  blAwbDetails: string;
  billCurrency: string;
  netTotalTax: number;
  netTotalNonTax: number;
  financialYear: string;
}
