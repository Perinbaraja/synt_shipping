export interface ColumnConfig {
  key: string;
  label: string;
}

export type RowActionType = 'VIEW' | 'PREVIEW' | 'APPROVE' | 'FINALIZE';

export interface QueueConfig {
  id: string;
  title: string;
  endpointKey: string;
  columns: ColumnConfig[];
  actions?: RowActionType[];
  opensPrintModalOnPreview?: boolean;
  children?: QueueConfig[];
}

const FOLLOWUP_COLUMNS: ColumnConfig[] = [
  { key: 'module', label: 'MODULE' },
  { key: 'followupDetails', label: 'FOLLOWUP DETAILS' },
  { key: 'followType', label: 'FOLLOW TYPE' },
  { key: 'contactPerson', label: 'CONTACT PERSON' },
  { key: 'contactPersonEmail', label: 'CONTACT PERSON EMAIL' },
  { key: 'contactPersonMobile', label: 'CONTACT PERSON MOBILE' },
  { key: 'callDate', label: 'CALL DATE' },
  { key: 'inTime', label: 'IN TIME' },
  { key: 'outTime', label: 'OUT TIME' },
  { key: 'nextFollowupDate', label: 'NEXT FOLLOWUP DATE' },
  { key: 'callActivity', label: 'CALL ACTIVITY' },
  { key: 'nextAction', label: 'NEXT ACTION' },
];

const ENQUIRY_CUTOFF_COLUMNS: ColumnConfig[] = [
  { key: 'enquiryNo', label: 'ENQUIRY NO' },
  { key: 'enquiryDate', label: 'ENQUIRY DATE' },
  { key: 'customerName', label: 'CUSTOMER NAME' },
  { key: 'enquiryCutoffDate', label: 'ENQUIRY CUT-OFF DATE' },
  { key: 'contactPerson', label: 'CONTACT PERSON' },
  { key: 'contactPersonEmail', label: 'CONTACT PERSON EMAIL' },
  { key: 'contactPersonMobile', label: 'CONTACT PERSON MOBILE' },
];

export const SALES_QUEUES: QueueConfig[] = [
  {
    id: 'sales-upcoming-followups',
    title: 'UPCOMING FOLLOWUPS',
    endpointKey: 'sales/upcoming-followups',
    actions: ['VIEW'],
    columns: FOLLOWUP_COLUMNS,
  },
  {
    id: 'sales-expired-followups',
    title: 'EXPIRED FOLLOWUPS',
    endpointKey: 'sales/expired-followups',
    actions: ['VIEW'],
    columns: FOLLOWUP_COLUMNS,
  },
  {
    id: 'sales-enquiry-upcoming-cutoff',
    title: 'ENQUIRY UPCOMING CUTOFF DATE',
    endpointKey: 'sales/enquiry-upcoming-cutoff',
    actions: ['VIEW'],
    columns: ENQUIRY_CUTOFF_COLUMNS,
  },
  {
    id: 'sales-enquiry-expired-cutoff',
    title: 'ENQUIRY EXPIRED CUTOFF DATE',
    endpointKey: 'sales/enquiry-expired-cutoff',
    actions: ['VIEW'],
    columns: ENQUIRY_CUTOFF_COLUMNS,
  },
  {
    id: 'sales-enquiry-pending-quote',
    title: 'ENQUIRY PENDING QUOTE CREATION',
    endpointKey: 'sales/enquiry-pending-quote',
    actions: ['VIEW'],
    columns: [
      { key: 'enquiryNo', label: 'ENQUIRY NO' },
      { key: 'enquiryDate', label: 'ENQUIRY DATE' },
      { key: 'customer', label: 'CUSTOMER' },
      { key: 'branch', label: 'BRANCH' },
      { key: 'prospect', label: 'PROSPECT' },
      { key: 'shipmentDetails', label: 'SHIPMENT DETAILS' },
    ],
  },
  {
    id: 'sales-quotations-in-progress',
    title: 'QUOTATIONS IN PROGRESS',
    endpointKey: 'sales/quotations-in-progress',
    actions: ['VIEW'],
    columns: [
      { key: 'quotationNo', label: 'QUOTATION NO' },
      { key: 'customer', label: 'CUSTOMER' },
      { key: 'branch', label: 'BRANCH' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
      { key: 'shipmentDetails', label: 'SHIPMENT DETAILS' },
    ],
  },
  {
    id: 'sales-quotation-pending-approval',
    title: 'QUOTATION PENDING APPROVAL',
    endpointKey: 'sales/quotation-pending-approval',
    actions: ['PREVIEW', 'APPROVE'],
    columns: [
      { key: 'quotationNo', label: 'QUOTATION NO' },
      { key: 'quotationDate', label: 'QUOTATION DATE' },
      { key: 'enquiryNo', label: 'ENQUIRY NO' },
      { key: 'shipmentType', label: 'SHIPMENT TYPE' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
      { key: 'customer', label: 'CUSTOMER' },
      { key: 'shipmentDetails', label: 'SHIPMENT DETAILS' },
    ],
  },
  {
    id: 'sales-quotation-pending-finalize',
    title: 'QUOTATION PENDING FINALIZE',
    endpointKey: 'sales/quotation-pending-finalize',
    actions: ['VIEW', 'PREVIEW', 'FINALIZE'],
    opensPrintModalOnPreview: true,
    columns: [
      { key: 'quotationNo', label: 'QUOTATION NO' },
      { key: 'quotationDate', label: 'QUOTATION DATE' },
      { key: 'versionNo', label: 'VERSION NO' },
      { key: 'versionDate', label: 'VERSION DATE' },
      { key: 'amount', label: 'AMOUNT' },
      { key: 'customer', label: 'CUSTOMER' },
      { key: 'shipmentDetails', label: 'SHIPMENT DETAILS' },
    ],
  },
];

export const EXPORT_SHIPMENT_MODES = [
  'EXP_SEA_FCL',
  'EXP_SEA_LCL',
  'EXP_AIR',
  'EXP_OTHERS',
  'EXP_ROAD_FCL',
  'EXP_ROAD_LCL',
  'CROSSCOUNTRY_EXP_FCL',
  'CROSSCOUNTRY_EXP_LCL',
  'CROSSCOUNTRY_EXP_AIR',
  'EXP_OTHERS_SEA',
  'EXP_OTHERS_AIR',
  'EXP_SEA_RO-RO',
  'EXP_BREAKBULK',
  'EXP_ROAD_FTL',
  'EXP_ROAD_LTL',
] as const;

export const IMPORT_SHIPMENT_MODES = [
  'IMP_SEA_FCL',
  'IMP_SEA_LCL',
  'IMP_AIR',
  'IMP_OTHERS',
  'IMP_ROAD_FCL',
  'IMP_ROAD_LCL',
  'CROSSCOUNTRY_IMP_FCL',
  'CROSSCOUNTRY_IMP_LCL',
  'CROSSCOUNTRY_IMP_AIR',
  'IMP_OTHERS_SEA',
  'IMP_OTHERS_AIR',
  'IMP_SEA_RO-RO',
  'IMP_ROAD_FTL',
  'IMP_ROAD_LTL',
  'IMP_BREAKBULK',
] as const;

const BOOKING_REF_STATUS_COLS: ColumnConfig[] = [
  { key: 'bookingRef', label: 'BOOKING REF' },
  { key: 'bookingDate', label: 'BOOKING DATE' },
  { key: 'shipper', label: 'SHIPPER' },
  { key: 'consignee', label: 'CONSIGNEE' },
  { key: 'origin', label: 'ORIGIN' },
  { key: 'destination', label: 'DESTINATION' },
  { key: 'status', label: 'STATUS' },
];

const HBL_BASE_COLS: ColumnConfig[] = [
  { key: 'bookingNo', label: 'BOOKING NO' },
  { key: 'bookingDate', label: 'BOOKING DATE' },
  { key: 'shipper', label: 'SHIPPER' },
  { key: 'consignee', label: 'CONSIGNEE' },
  { key: 'blNo', label: 'BL NO' },
  { key: 'blDate', label: 'BL DATE' },
  { key: 'blType', label: 'BL TYPE' },
];

const VESSEL_ONBOARD_COLS: ColumnConfig[] = [
  { key: 'bookingNo', label: 'BOOKING NO' },
  { key: 'bookingDate', label: 'BOOKING DATE' },
  { key: 'shipper', label: 'SHIPPER' },
  { key: 'consignee', label: 'CONSIGNEE' },
  { key: 'origin', label: 'ORIGIN' },
  { key: 'destination', label: 'DESTINATION' },
  { key: 'vesselName', label: 'VESSEL NAME' },
  { key: 'transEtd', label: 'TRANS ETD' },
  { key: 'transEta', label: 'TRANS ETA' },
];

const CONTAINER_PRE_BOOKING_COLS: ColumnConfig[] = [
  { key: 'date', label: 'DATE' },
  { key: 'shipper', label: 'SHIPPER' },
  { key: 'invoiceNo', label: 'INVOICE NO' },
  { key: 'consignee', label: 'CONSIGNEE' },
  { key: 'origin', label: 'ORIGIN' },
  { key: 'destination', label: 'DESTINATION' },
  { key: 'noOfContainers', label: 'NO OF CONTAINERS' },
  { key: 'liner', label: 'LINER' },
  { key: 'forwarder', label: 'FORWARDER' },
  { key: 'referenceNo', label: 'REFERENCE NO' },
  { key: 'linerBookingNo', label: 'LINER BOOKING NO' },
];

const CHECKLIST_BASE_COLS: ColumnConfig[] = [
  { key: 'bookingNo', label: 'BOOKING NO' },
  { key: 'bookingDate', label: 'BOOKING DATE' },
  { key: 'shipper', label: 'SHIPPER' },
  { key: 'consignee', label: 'CONSIGNEE' },
  { key: 'invoiceNo', label: 'INVOICE NO' },
  { key: 'invoiceDate', label: 'INVOICE DATE' },
];

export const CONTAINER_MOVEMENT_STAGES: QueueConfig[] = [
  {
    id: 'cm-pre-booking',
    title: 'PRE BOOKING',
    endpointKey: 'container-movement/pre-booking',
    columns: CONTAINER_PRE_BOOKING_COLS,
  },
  {
    id: 'cm-pending-movement',
    title: 'PENDING MOVEMENT',
    endpointKey: 'container-movement/pending-movement',
    columns: [
      ...CONTAINER_PRE_BOOKING_COLS,
      { key: 'plotValid', label: 'PLOT VALID' },
    ],
  },
  {
    id: 'cm-movement-in-progress',
    title: 'MOVEMENT IN PROGRESS',
    endpointKey: 'container-movement/movement-in-progress',
    columns: [
      { key: 'bookingDate', label: 'BOOKING DATE' },
      { key: 'shipper', label: 'SHIPPER' },
      { key: 'invoiceNo', label: 'INVOICE NO' },
      { key: 'consignee', label: 'CONSIGNEE' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
      { key: 'liner', label: 'LINER' },
      { key: 'forwarder', label: 'FORWARDER' },
      { key: 'containerNo', label: 'CONTAINER NO' },
      { key: 'tracking', label: 'TRACKING' },
      { key: 'linerSealNo', label: 'LINER SEAL NO' },
      { key: 'vehicleNo', label: 'VEHICLE NO' },
      { key: 'vehicleTracking', label: 'TRACKING' },
      { key: 'linerBookingNo', label: 'LINER BOOKING NO' },
      { key: 'plot', label: 'PLOT' },
      { key: 'referenceNo', label: 'REFERENCE NO' },
      { key: 'factoryIn', label: 'FACTORY IN' },
      { key: 'factoryOut', label: 'FACTORY OUT' },
      { key: 'factoryHalting', label: 'FACTORY HALTING' },
      { key: 'sbDetails', label: 'SB DETAILS' },
    ],
  },
  {
    id: 'cm-container-in-cfs',
    title: 'CONTAINER IN CFS',
    endpointKey: 'container-movement/container-in-cfs',
    columns: [
      { key: 'date', label: 'DATE' },
      { key: 'shipper', label: 'SHIPPER' },
      { key: 'invoiceNo', label: 'INVOICE NO' },
      { key: 'consignee', label: 'CONSIGNEE' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
      { key: 'liner', label: 'LINER' },
      { key: 'forwarder', label: 'FORWARDER' },
      { key: 'referenceNo', label: 'REFERENCE NO' },
      { key: 'containerNo', label: 'CONTAINER NO' },
      { key: 'vehicleNo', label: 'VEHICLE NO' },
      { key: 'clearance', label: 'CLEARANCE' },
      { key: 'cfsOut', label: 'CFS OUT' },
    ],
  },
  {
    id: 'cm-movement-to-terminal',
    title: 'MOVEMENT TO TERMINAL',
    endpointKey: 'container-movement/movement-to-terminal',
    columns: [
      { key: 'bookingDate', label: 'BOOKING DATE' },
      { key: 'shipper', label: 'SHIPPER' },
      { key: 'invoiceNo', label: 'INVOICE NO' },
      { key: 'consignee', label: 'CONSIGNEE' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
      { key: 'liner', label: 'LINER' },
      { key: 'forwarder', label: 'FORWARDER' },
      { key: 'referenceNo', label: 'REFERENCE NO' },
      { key: 'containerNo', label: 'CONTAINER NO' },
      { key: 'tracking', label: 'TRACKING' },
      { key: 'vehicleNo', label: 'VEHICLE NO' },
      { key: 'vehicleTracking', label: 'TRACKING' },
    ],
  },
  {
    id: 'cm-pending-sb-er',
    title: 'PENDING SB ER VERIFICATION COPY',
    endpointKey: 'container-movement/pending-sb-er-verification',
    columns: [
      { key: 'date', label: 'DATE' },
      { key: 'shipper', label: 'SHIPPER' },
      { key: 'invoiceNo', label: 'INVOICE NO' },
      { key: 'consignee', label: 'CONSIGNEE' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
      { key: 'liner', label: 'LINER' },
      { key: 'forwarder', label: 'FORWARDER' },
      { key: 'referenceNo', label: 'REFERENCE NO' },
      { key: 'containerNo', label: 'CONTAINER NO' },
      { key: 'sbNo', label: 'SB NO' },
      { key: 'sbDate', label: 'SB DATE' },
      { key: 'bookingNo', label: 'BOOKING NO' },
      { key: 'erCopyVerificationDate', label: 'ER COPY VERIFICATION DATE' },
    ],
  },
];

export const OPERATIONAL_STAGES: QueueConfig[] = [
  {
    id: 'booking-pending-confirmation',
    title: 'BOOKING PENDING CONFIRMATION',
    endpointKey: 'booking-pending-confirmation',
    columns: BOOKING_REF_STATUS_COLS,
  },
  {
    id: 'pending-liner-booking',
    title: 'PENDING LINER BOOKING',
    endpointKey: 'pending-liner-booking',
    columns: BOOKING_REF_STATUS_COLS,
  },
  {
    id: 'pending-trans-shipment-details',
    title: 'PENDING TRANS-SHIPMENT DETAILS',
    endpointKey: 'pending-trans-shipment-details',
    columns: BOOKING_REF_STATUS_COLS.slice(0, 6),
  },
  {
    id: 'pending-hbl-draft',
    title: 'PENDING HBL DRAFT',
    endpointKey: 'pending-hbl-draft',
    columns: HBL_BASE_COLS,
  },
  {
    id: 'pending-hbl-approval',
    title: 'PENDING HBL APPROVAL',
    endpointKey: 'pending-hbl-approval',
    columns: [
      ...HBL_BASE_COLS,
      { key: 'draftSentDate', label: 'DRAFT SENT DATE' },
      { key: 'approvedDate', label: 'APPROVED DATE' },
    ],
  },
  {
    id: 'pending-hbl-release',
    title: 'PENDING HBL RELEASE',
    endpointKey: 'pending-hbl-release',
    columns: [
      ...HBL_BASE_COLS,
      { key: 'draftSentDate', label: 'DRAFT SENT DATE' },
    ],
  },
  {
    id: 'pending-consolidation',
    title: 'PENDING CONSOLIDATION',
    endpointKey: 'pending-consolidation',
    columns: [
      { key: 'bookingNo', label: 'BOOKING NO' },
      { key: 'bookingDate', label: 'BOOKING DATE' },
      { key: 'shipper', label: 'SHIPPER' },
      { key: 'consignee', label: 'CONSIGNEE' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
      { key: 'hblNo', label: 'HBL NO' },
      { key: 'hblDate', label: 'HBL DATE' },
      { key: 'consolPort', label: 'CONSOL PORT' },
    ],
  },
  {
    id: 'pending-mbl-draft',
    title: 'PENDING MBL DRAFT',
    endpointKey: 'pending-mbl-draft',
    columns: [
      { key: 'bookingNo', label: 'BOOKING NO' },
      { key: 'bookingDate', label: 'BOOKING DATE' },
      { key: 'shipper', label: 'SHIPPER' },
      { key: 'consignee', label: 'CONSIGNEE' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
      { key: 'mblNo', label: 'MBL NO' },
      { key: 'mblDate', label: 'MBL DATE' },
      { key: 'consolPort', label: 'CONSOL PORT' },
    ],
  },
  {
    id: 'pending-fumigation',
    title: 'PENDING FUMIGATION',
    endpointKey: 'pending-fumigation',
    columns: [
      { key: 'bookingNo', label: 'BOOKING NO' },
      { key: 'bookingDate', label: 'BOOKING DATE' },
      { key: 'bookingParty', label: 'BOOKING PARTY' },
      { key: 'containerNo', label: 'CONTAINER NO' },
      { key: 'fumigationCompany', label: 'FUMIGATION COMPANY' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
    ],
  },
  {
    id: 'pending-insurance',
    title: 'PENDING INSURANCE',
    endpointKey: 'pending-insurance',
    columns: [
      { key: 'bookingNo', label: 'BOOKING NO' },
      { key: 'bookingDate', label: 'BOOKING DATE' },
      { key: 'bookingParty', label: 'BOOKING PARTY' },
      { key: 'containerNo', label: 'CONTAINER NO' },
      { key: 'insurance', label: 'INSURANCE' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
    ],
  },
  {
    id: 'pending-survey',
    title: 'PENDING SURVEY',
    endpointKey: 'pending-survey',
    columns: [
      { key: 'bookingNo', label: 'BOOKING NO' },
      { key: 'bookingDate', label: 'BOOKING DATE' },
      { key: 'bookingParty', label: 'BOOKING PARTY' },
      { key: 'containerNo', label: 'CONTAINER NO' },
      { key: 'surveyor', label: 'SURVEYOR' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
    ],
  },
  {
    id: 'pending-lashing',
    title: 'PENDING LASHING',
    endpointKey: 'pending-lashing',
    columns: [
      { key: 'bookingNo', label: 'BOOKING NO' },
      { key: 'bookingDate', label: 'BOOKING DATE' },
      { key: 'bookingParty', label: 'BOOKING PARTY' },
      { key: 'containerNo', label: 'CONTAINER NO' },
      { key: 'lashing', label: 'LASHING' },
      { key: 'origin', label: 'ORIGIN' },
      { key: 'destination', label: 'DESTINATION' },
    ],
  },
  {
    id: 'pending-vessel-onboard',
    title: 'PENDING VESSEL ONBOARD',
    endpointKey: 'pending-vessel-onboard',
    columns: VESSEL_ONBOARD_COLS,
  },
  {
    id: '1-leg-journey-enroute',
    title: '1 LEG JOURNEY ENROUTE',
    endpointKey: '1-leg-journey-enroute',
    columns: [
      ...VESSEL_ONBOARD_COLS,
      { key: 'transAta', label: 'TRANS ATA' },
    ],
  },
  {
    id: 'pending-trans-shipment-confirmation',
    title: 'PENDING TRANS-SHIPMENT CONFIRMATION',
    endpointKey: 'pending-trans-shipment-confirmation',
    columns: VESSEL_ONBOARD_COLS,
  },
  {
    id: 'container-movement',
    title: 'CONTAINER MOVEMENT',
    endpointKey: 'container-movement',
    columns: [],
    children: CONTAINER_MOVEMENT_STAGES,
  },
  {
    id: 'pending-checklist-creation',
    title: 'PENDING CHECKLIST CREATION',
    endpointKey: 'pending-checklist-creation',
    columns: CHECKLIST_BASE_COLS,
  },
  {
    id: 'pending-customs-filling',
    title: 'PENDING CUSTOMS FILLING',
    endpointKey: 'pending-customs-filling',
    columns: [
      ...CHECKLIST_BASE_COLS,
      { key: 'jobNo', label: 'JOB NO' },
      { key: 'jobDate', label: 'JOB DATE' },
    ],
  },
  {
    id: 'pending-assessment',
    title: 'PENDING ASSESSMENT',
    endpointKey: 'pending-assessment',
    columns: [
      ...CHECKLIST_BASE_COLS,
      { key: 'sbNo', label: 'SB NO' },
      { key: 'sbDate', label: 'SB DATE' },
      { key: 'fobValue', label: 'FOB Value' },
    ],
  },
  {
    id: 'pending-clearance',
    title: 'PENDING CLEARANCE',
    endpointKey: 'pending-clearance',
    columns: [
      ...CHECKLIST_BASE_COLS,
      { key: 'directExamMark', label: 'DIRECT EXAM MARK' },
      { key: 'assessmentDate', label: 'ASSESSMENT DATE' },
    ],
  },
  {
    id: 'bl-awaiting',
    title: 'BL AWAITING',
    endpointKey: 'bl-awaiting',
    columns: [
      { key: 'bookingNo', label: 'BOOKING NO' },
      { key: 'bookingDate', label: 'BOOKING DATE' },
      { key: 'shipper', label: 'SHIPPER' },
      { key: 'consignee', label: 'CONSIGNEE' },
    ],
  },
];

const ACCOUNTS_DEFAULT_COLS: ColumnConfig[] = [
  { key: 'voucherNo', label: 'VOUCHER / BILL NO' },
  { key: 'voucherDate', label: 'DATE' },
  { key: 'partyName', label: 'PARTY NAME' },
  { key: 'referenceNo', label: 'REFERENCE NO' },
  { key: 'currency', label: 'CURRENCY' },
  { key: 'amount', label: 'AMOUNT' },
  { key: 'status', label: 'STATUS' },
];

export const ACCOUNTS_QUEUES: QueueConfig[] = [
  {
    id: 'accounts-sales',
    title: 'SALES',
    endpointKey: 'accounts/sales',
    columns: ACCOUNTS_DEFAULT_COLS,
    actions: ['VIEW'],
  },
  {
    id: 'accounts-purchase',
    title: 'PURCHASE',
    endpointKey: 'accounts/purchase',
    columns: ACCOUNTS_DEFAULT_COLS,
    actions: ['VIEW'],
  },
  {
    id: 'accounts-payment',
    title: 'PAYMENT',
    endpointKey: 'accounts/payment',
    columns: ACCOUNTS_DEFAULT_COLS,
    actions: ['VIEW'],
  },
  {
    id: 'accounts-receipt',
    title: 'RECEIPT',
    endpointKey: 'accounts/receipt',
    columns: ACCOUNTS_DEFAULT_COLS,
    actions: ['VIEW'],
  },
  {
    id: 'accounts-suspense-payment',
    title: 'SUSPENSE PAYMENT',
    endpointKey: 'accounts/suspense-payment',
    columns: ACCOUNTS_DEFAULT_COLS,
    actions: ['VIEW'],
  },
  {
    id: 'accounts-expenses',
    title: 'EXPENSES',
    endpointKey: 'accounts/expenses',
    columns: ACCOUNTS_DEFAULT_COLS,
    actions: ['VIEW'],
  },
];
