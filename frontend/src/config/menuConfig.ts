export interface MenuItemNode {
  id: string;
  label: string;
  moduleKey?: string;
  children?: MenuItemNode[];
}

export const MAIN_MENU_CONFIG: MenuItemNode[] = [
  {
    id: 'sales',
    label: 'SALES',
    children: [
      { id: 'sales-lead-company', label: 'LEAD COMPANY', moduleKey: 'SALES_LEAD_COMPANY' },
      { id: 'sales-enquiry', label: 'ENQUIRY', moduleKey: 'SALES_ENQUIRY' },
      { id: 'sales-quotation', label: 'QUOTATION', moduleKey: 'SALES_QUOTATION' },
      { id: 'sales-call-activity', label: 'CALL ACTIVITY', moduleKey: 'SALES_CALL_ACTIVITY' },
      { id: 'sales-contract', label: 'CONTRACT', moduleKey: 'SALES_CONTRACT' },
    ],
  },
  {
    id: 'export',
    label: 'EXPORT',
    children: [
      {
        id: 'export-booking',
        label: 'BOOKING EXP',
        children: [
          {
            id: 'export-booking-create',
            label: 'CREATE BOOKING EXP',
            children: [
              { id: 'exp-sea-fcl', label: 'EXP SEA FCL', moduleKey: 'CREATE_EXP_SEA_FCL' },
              { id: 'exp-sea-lcl', label: 'EXP SEA LCL', moduleKey: 'CREATE_EXP_SEA_LCL' },
              { id: 'exp-air', label: 'EXP AIR', moduleKey: 'CREATE_EXP_AIR' },
              { id: 'exp-others', label: 'EXP OTHERS', moduleKey: 'CREATE_EXP_OTHERS' },
              { id: 'cc-exp-fcl', label: 'CROSS COUNTRY EXP FCL', moduleKey: 'CREATE_CC_EXP_FCL' },
              { id: 'cc-exp-lcl', label: 'CROSS COUNTRY EXP LCL', moduleKey: 'CREATE_CC_EXP_LCL' },
              { id: 'cc-exp-air', label: 'CROSS COUNTRY EXP AIR', moduleKey: 'CREATE_CC_EXP_AIR' },
            ],
          },
          { id: 'export-booking-search', label: 'SEARCH BOOKING EXP', moduleKey: 'SEARCH_BOOKING_EXP' },
        ],
      },
      { id: 'export-shipping-bill', label: 'SHIPPING BILL', moduleKey: 'EXPORT_SHIPPING_BILL' },
      { id: 'export-bill-of-lading', label: 'BILL OF LADING', moduleKey: 'EXPORT_BILL_OF_LADING' },
      { id: 'export-airway-bill', label: 'AIRWAY BILL', moduleKey: 'EXPORT_AIRWAY_BILL' },
      {
        id: 'export-consolidation',
        label: 'CONSOLIDATION EXP',
        children: [
          { id: 'exp-consol-booking', label: 'BOOKING CONSOLIDATION', moduleKey: 'EXP_BOOKING_CONSOLIDATION' },
          { id: 'exp-consol-search', label: 'CONSOL BOOKING SEARCH', moduleKey: 'EXP_CONSOL_BOOKING_SEARCH' },
          { id: 'exp-consol-bl', label: 'BL CONSOLIDATION', moduleKey: 'EXP_BL_CONSOLIDATION' },
          { id: 'exp-consol-awb', label: 'AWB CONSOLIDATION', moduleKey: 'EXP_AWB_CONSOLIDATION' },
        ],
      },
      { id: 'export-billing', label: 'BILLING', moduleKey: 'EXPORT_BILLING' },
    ],
  },
  {
    id: 'import',
    label: 'IMPORT',
    children: [
      {
        id: 'import-booking',
        label: 'BOOKING IMP',
        children: [
          {
            id: 'import-booking-create',
            label: 'CREATE BOOKING IMP',
            children: [
              { id: 'imp-sea-fcl', label: 'IMP SEA FCL', moduleKey: 'CREATE_IMP_SEA_FCL' },
              { id: 'imp-sea-lcl', label: 'IMP SEA LCL', moduleKey: 'CREATE_IMP_SEA_LCL' },
              { id: 'imp-air', label: 'IMP AIR', moduleKey: 'CREATE_IMP_AIR' },
              { id: 'imp-others', label: 'IMP OTHERS', moduleKey: 'CREATE_IMP_OTHERS' },
              { id: 'imp-break-bulk', label: 'IMP BREAK BULK', moduleKey: 'CREATE_IMP_BREAK_BULK' },
              { id: 'imp-exbond', label: 'IMP EXBOND', moduleKey: 'CREATE_IMP_EXBOND' },
              { id: 'cc-imp-fcl', label: 'CROSS COUNTRY IMP FCL', moduleKey: 'CREATE_CC_IMP_FCL' },
              { id: 'cc-imp-lcl', label: 'CROSS COUNTRY IMP LCL', moduleKey: 'CREATE_CC_IMP_LCL' },
              { id: 'cc-imp-air', label: 'CROSS COUNTRY IMP AIR', moduleKey: 'CREATE_CC_IMP_AIR' },
            ],
          },
          { id: 'import-booking-search', label: 'SEARCH BOOKING IMP', moduleKey: 'SEARCH_BOOKING_IMP' },
        ],
      },
      { id: 'import-bill-of-entry', label: 'BILL OF ENTRY', moduleKey: 'IMPORT_BILL_OF_ENTRY' },
      {
        id: 'import-consolidation',
        label: 'CONSOLIDATION IMP',
        children: [
          { id: 'imp-consol-booking', label: 'BOOKING CONSOLIDATION', moduleKey: 'IMP_BOOKING_CONSOLIDATION' },
          { id: 'imp-consol-search', label: 'CONSOL BOOKING SEARCH', moduleKey: 'IMP_CONSOL_BOOKING_SEARCH' },
          {
            id: 'imp-consol-manifest',
            label: 'CONSOL MANIFEST',
            children: [
              { id: 'imp-air-consol-manifest', label: 'AIR CONSOL MANIFEST', moduleKey: 'IMP_AIR_CONSOL_MANIFEST' },
            ],
          },
        ],
      },
      { id: 'import-billing', label: 'BILLING', moduleKey: 'IMPORT_BILLING' },
    ],
  },
  {
    id: 'accounts',
    label: 'ACCOUNTS',
    children: [
      { id: 'acc-receivable', label: 'ACCOUNTS RECEIVABLE', moduleKey: 'ACCOUNTS_RECEIVABLE' },
      { id: 'acc-payable', label: 'ACCOUNTS PAYABLE', moduleKey: 'ACCOUNTS_PAYABLE' },
      { id: 'acc-remittance', label: 'REMITTANCE', moduleKey: 'ACCOUNTS_REMITTANCE' },
      { id: 'acc-purchase', label: 'PURCHASE', moduleKey: 'ACCOUNTS_PURCHASE' },
      { id: 'acc-payment-indent', label: 'PAYMENT INDENT', moduleKey: 'ACCOUNTS_PAYMENT_INDENT' },
      { id: 'acc-expenses', label: 'EXPENSES', moduleKey: 'ACCOUNTS_EXPENSES' },
      { id: 'acc-suspense', label: 'SUSPENSE PAYMENT', moduleKey: 'ACCOUNTS_SUSPENSE_PAYMENT' },
      { id: 'acc-tally', label: 'TALLY INTEGRATION', moduleKey: 'ACCOUNTS_TALLY_INTEGRATION' },
      { id: 'acc-ledger', label: 'LEDGER', moduleKey: 'ACCOUNTS_LEDGER' },
      { id: 'acc-ledger-group', label: 'LEDGER GROUP', moduleKey: 'ACCOUNTS_LEDGER_GROUP' },
      { id: 'acc-voucher', label: 'ACCOUNTS VOUCHER', moduleKey: 'ACCOUNTS_VOUCHER' },
      { id: 'acc-balance-sheet', label: 'BALANCE SHEET', moduleKey: 'ACCOUNTS_BALANCE_SHEET' },
    ],
  },
  {
    id: 'report',
    label: 'REPORT',
    children: [
      { id: 'rep-bill', label: 'BILL REPORT', moduleKey: 'REPORT_BILL' },
      { id: 'rep-pnl', label: 'P&L REPORT', moduleKey: 'REPORT_PNL' },
      { id: 'rep-gst', label: 'GST REPORT', moduleKey: 'REPORT_GST' },
      { id: 'rep-tds', label: 'TDS REPORT', moduleKey: 'REPORT_TDS' },
      { id: 'rep-purchase', label: 'PURCHASE REPORT', moduleKey: 'REPORT_PURCHASE' },
      { id: 'rep-cash-exp', label: 'CASH EXPENSES REPORT', moduleKey: 'REPORT_CASH_EXPENSES' },
      { id: 'rep-ageing', label: 'AGEING REPORT', moduleKey: 'REPORT_AGEING' },
      { id: 'rep-ledger', label: 'LEDGER REPORT', moduleKey: 'REPORT_LEDGER' },
      { id: 'rep-booking', label: 'BOOKING REPORT', moduleKey: 'REPORT_BOOKING' },
      { id: 'rep-consol-mis', label: 'CONSOLIDATION MIS REPORT', moduleKey: 'REPORT_CONSOL_MIS' },
      { id: 'rep-imp-duty', label: 'IMPORT ITEM WISE DUTY REPORT', moduleKey: 'REPORT_IMPORT_DUTY' },
    ],
  },
  {
    id: 'administrator',
    label: 'ADMINISTRATOR',
    children: [
      { id: 'admin-company', label: 'COMPANY', moduleKey: 'ADMIN_COMPANY' },
      { id: 'admin-charge-type', label: 'CHARGE TYPE', moduleKey: 'ADMIN_CHARGE_TYPE' },
      { id: 'admin-tool-ops', label: 'ADMIN TOOL - OPERATIONS', moduleKey: 'ADMIN_TOOL_OPERATIONS' },
      { id: 'admin-custom-report', label: 'CUSTOMIZED REPORT', moduleKey: 'ADMIN_CUSTOMIZED_REPORT' },
    ],
  },
];

