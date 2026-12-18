import {
  AttachmentEntry,
  HistoryAuditEntry,
  ProgressUpdateEntry,
} from '../../components/sales/DetailSubTabs';

export interface LeadContact {
  id: string;
  name: string;
  designation: string;
  countryCode: string;
  mobile: string;
  phone: string;
  email: string;
  teamsId: string;
  keyPerson: boolean;
}

export interface LeadCompany {
  id: string;
  companyName: string;
  domesticOverseas: 'DOMESTIC' | 'OVERSEAS';
  city: string;
  state: string;
  country: string;
  pinCode: string;
  address: string;
  website: string;
  prospect: string;
  salesContact: string;
  createdDate: string;
  nextFollowupDate: string;
  leadSource: string;
  cargoType: string;
  serviceType: string;
  applicableTo: string[];
  status: string;
  companyProfile: string;
  contacts: LeadContact[];
  progressUpdates: ProgressUpdateEntry[];
  attachments: AttachmentEntry[];
  history: HistoryAuditEntry[];
}

export interface EnquiryRecord {
  id: string;
  enquiryNo: string;
  enquiryDate: string;
  cutoffDate: string;
  customerType: 'EXISTING COMPANY' | 'LEAD COMPANY';
  company: string;
  branch: string;
  contactName: string;
  designation: string;
  mobileCountryCode: string;
  mobile: string;
  landline: string;
  email: string;
  address: string;
  applicableTo: string[];
  enquiryProspect: string;
  salesContact: string;
  status: string;
  shipmentType: string;
  placeOfReceipt: string;
  originPort: string;
  destinationPort: string;
  placeOfDelivery: string;
  portOfDischarge: string;
  cargoType: string;
  dgCargo: boolean;
  noOfPackages: number;
  packageType: string;
  shipmentTerm: string;
  wtUnit: string;
  netWt: number;
  grossWt: number;
  chargeWt: number;
  invoiceValue: number;
  invoiceCurrency: string;
  quotationSent: 'YES' | 'NO';
  financialYear: string;
  progressUpdates: ProgressUpdateEntry[];
  attachments: AttachmentEntry[];
  history: HistoryAuditEntry[];
}

export interface QuotationChargeLine {
  id: string;
  chargeDescription: string;
  unit: string;
  qty: number;
  currency: string;
  rate: number;
  taxPercent: number;
}

export interface QuotationRecord {
  id: string;
  quotationNo: string;
  quotationDate: string;
  quotationRef: string;
  quotationType: 'NORMAL' | 'DETAILED';
  customerType: 'EXISTING COMPANY' | 'LEAD COMPANY';
  company: string;
  branch: string;
  contactName: string;
  email: string;
  designation: string;
  mobileCountryCode: string;
  mobile: string;
  landline: string;
  address: string;
  applicableTo: string[];
  salesContact: string;
  pricingExecutive: string;
  status: string;
  shipmentType: string;
  placeOfReceipt: string;
  originPort: string;
  destinationPort: string;
  placeOfDelivery: string;
  noOfPackages: number;
  packageType: string;
  shipmentTerm: string;
  cargoType: string;
  dgCargo: boolean;
  wtUnit: string;
  netWeight: number;
  grossWt: number;
  chargeWt: number;
  overseasAgent: string;
  partyRef: string;
  financialYear: string;
  chargeLines: QuotationChargeLine[];
  progressUpdates: ProgressUpdateEntry[];
  attachments: AttachmentEntry[];
  history: HistoryAuditEntry[];
}

export interface CallActivityRecord {
  id: string;
  module: string;
  name: string;
  contactPerson: string;
  mobile: string;
  designation: string;
  prospect: string;
  city: string;
  country: string;
  salesContact: string;
  callDate: string;
  createdBy: string;
  remarks: string;
  followType: string;
  followupDate: string;
  nextAction: string;
  authorizationPerson: string;
}

export interface ContractRate {
  id: string;
  chargeDescription: string;
  unit: string;
  rate: number;
  currency: string;
}

export interface ContractRecord {
  id: string;
  transactionType: 'SELLING' | 'BUYING';
  contractRef: string;
  applicableTo: string;
  internalCompany: string;
  extCompany: string;
  shipmentType: string;
  fromDate: string;
  toDate: string;
  origin: string;
  destination: string;
  status: string;
  remarks: string;
  notes: string;
  rates: ContractRate[];
  attachments: AttachmentEntry[];
  history: HistoryAuditEntry[];
}
