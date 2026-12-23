import React, { useState } from 'react';
import { FileText, Save } from 'lucide-react';
import { CallActivityReport } from '../sales/CallActivityReport';
import { ContractDetail } from '../sales/ContractDetail';
import { ContractList } from '../sales/ContractList';
import { EnquiryDetail } from '../sales/EnquiryDetail';
import { EnquiryList } from '../sales/EnquiryList';
import { LeadCompanyDetail } from '../sales/LeadCompanyDetail';
import { LeadCompanyList } from '../sales/LeadCompanyList';
import { QuotationDetail } from '../sales/QuotationDetail';
import { QuotationList } from '../sales/QuotationList';
import { ExportAwbList } from '../export/ExportAwbList';
import { ExportBillList } from '../export/ExportBillList';
import { ExportBlList } from '../export/ExportBlList';
import { ExportBookingConsolidation } from '../export/ExportBookingConsolidation';
import { ExportBookingDetail } from '../export/ExportBookingDetail';
import { ExportBookingSearch } from '../export/ExportBookingSearch';
import { ExportConsolSearch } from '../export/ExportConsolSearch';
import { WorkspaceTab, useTabStore } from '../../stores/useTabStore';
import { useThemeStore } from '../../stores/useThemeStore';
import { QuickSearchResultsView } from './QuickSearchResultsView';

interface ModuleTabViewProps {
  tab: WorkspaceTab;
}

/**
 * Routes workspace tab moduleKeys to their respective feature screens while
 * keeping mounted tabs alive in the DOM across tab switches.
 */
export const ModuleTabView: React.FC<ModuleTabViewProps> = ({ tab }) => {
  const skin = useThemeStore((s) => s.getActiveSkin());
  const setTabDirty = useTabStore((s) => s.setTabDirty);

  const [filterText, setFilterText] = useState(tab.params?.query ?? '');
  const [notes, setNotes] = useState('');

  switch (tab.moduleKey) {
    case 'SALES_LEAD_COMPANY':
      return <LeadCompanyList />;
    case 'LEADCOMPANY_DETAIL':
      return <LeadCompanyDetail tabId={tab.id} leadId={tab.params?.id} />;
    case 'SALES_ENQUIRY':
      return <EnquiryList />;
    case 'ENQUIRY_DETAIL':
      return <EnquiryDetail tabId={tab.id} enquiryId={tab.params?.id} />;
    case 'SALES_QUOTATION':
      return <QuotationList />;
    case 'QUOTATION_DETAIL':
      return (
        <QuotationDetail tabId={tab.id} quotationId={tab.params?.id} />
      );
    case 'SALES_CALL_ACTIVITY':
      return <CallActivityReport />;
    case 'SALES_CONTRACT':
      return <ContractList />;
    case 'CONTRACT_DETAIL':
      return <ContractDetail tabId={tab.id} contractId={tab.params?.id} />;
    case 'CREATE_EXP_SEA_FCL':
      return <ExportBookingDetail initialShipmentType="EXP_SEA_FCL" />;
    case 'CREATE_EXP_SEA_LCL':
      return <ExportBookingDetail initialShipmentType="EXP_SEA_LCL" />;
    case 'CREATE_EXP_AIR':
      return <ExportBookingDetail initialShipmentType="EXP_AIR" />;
    case 'CREATE_EXP_OTHERS':
      return <ExportBookingDetail initialShipmentType="EXP_OTHERS" />;
    case 'CREATE_CC_EXP_FCL':
      return <ExportBookingDetail initialShipmentType="CROSS_COUNTRY_EXP_FCL" />;
    case 'CREATE_CC_EXP_LCL':
      return <ExportBookingDetail initialShipmentType="CROSS_COUNTRY_EXP_LCL" />;
    case 'CREATE_CC_EXP_AIR':
      return <ExportBookingDetail initialShipmentType="CROSS_COUNTRY_EXP_AIR" />;
    case 'EXPORT_BOOKING_DETAIL':
      return <ExportBookingDetail bookingId={tab.params?.id} />;
    case 'SEARCH_BOOKING_EXP':
      return <ExportBookingSearch />;
    case 'EXPORT_BILL_OF_LADING':
    case 'EXP_BL_CONSOLIDATION':
      return <ExportBlList />;
    case 'EXPORT_AIRWAY_BILL':
    case 'EXP_AWB_CONSOLIDATION':
      return <ExportAwbList />;
    case 'EXP_BOOKING_CONSOLIDATION':
      return <ExportBookingConsolidation />;
    case 'EXP_CONSOL_BOOKING_SEARCH':
      return <ExportConsolSearch />;
    case 'EXPORT_BILLING':
      return <ExportBillList />;
    case 'QUICK_SEARCH':
    case 'DEEP_SEARCH':
      return (
        <QuickSearchResultsView
          initialQuery={tab.params?.query}
          initialSearchBy={tab.params?.searchBy}
          initialFinancialYear={tab.params?.financialYear}
          isDeepSearch={tab.moduleKey === 'DEEP_SEARCH'}
        />
      );
    default:
      break;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
        <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900">
          <FileText className="h-4 w-4" style={{ color: skin.accentBg }} />
          <span>{tab.title}</span>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-600">
          {tab.moduleKey}
        </span>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {tab.params ? (
          <div className="rounded-xl border border-blue-200 bg-blue-50/80 px-4 py-2.5 text-xs text-blue-900">
            Active Context:{' '}
            {Object.entries(tab.params)
              .map(([k, v]) => `${k}: ${v}`)
              .join(' | ')}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Quick Filter / Reference
            </label>
            <input
              type="text"
              value={filterText}
              onChange={(e) => {
                setFilterText(e.target.value);
                setTabDirty(tab.id, true);
              }}
              placeholder={`Search within ${tab.title}...`}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Working Notes (preserved across tab switches)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setTabDirty(tab.id, true);
              }}
              placeholder="Type notes and switch tabs to verify DOM preservation..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-slate-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-xs text-slate-500">
            {tab.isDirty
              ? 'Unsaved changes active in this tab.'
              : 'No unsaved changes.'}
          </span>
          <button
            type="button"
            onClick={() => setTabDirty(tab.id, false)}
            style={{ backgroundColor: skin.accentBg }}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-90"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
        </div>
      </div>
    </div>
  );
};
