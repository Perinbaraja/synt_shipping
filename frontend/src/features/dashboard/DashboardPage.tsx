import React, { useEffect, useState } from 'react';
import { Calendar, ClipboardList, Milestone } from 'lucide-react';
import {
  ACCOUNTS_QUEUES,
  EXPORT_SHIPMENT_MODES,
  IMPORT_SHIPMENT_MODES,
  OPERATIONAL_STAGES,
  QueueConfig,
  SALES_QUEUES,
} from '../../config/dashboardConfig';
import { FINANCIAL_YEARS, FinancialYear } from '../../config/themeConfig';
import { dashboardKeys } from '../../hooks/useDashboardQueries';
import { useTenant } from '../../hooks/useTenant';
import { queryClient } from '../../lib/queryClient';
import { dashboardService } from '../../services/dashboardService';
import { useThemeStore } from '../../stores/useThemeStore';
import { AccordionSection } from './AccordionSection';
import { DashboardSectionTable } from './DashboardSectionTable';
import { MilestoneView } from './MilestoneView';
import { PrintOptionsModal } from './PrintOptionsModal';

type DashboardViewMode = 'milestone' | 'detail';

export const DashboardPage: React.FC = () => {
  const { tenant } = useTenant();
  const skin = useThemeStore((s) => s.getActiveSkin());
  const financialYear = useThemeStore((s) => s.financialYear);
  const setFinancialYear = useThemeStore((s) => s.setFinancialYear);

  const [viewMode, setViewMode] = useState<DashboardViewMode>('detail');
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});
  const [printModalState, setPrintModalState] = useState<{
    isOpen: boolean;
    quotationNo?: string;
  }>({ isOpen: false });

  const toggleAccordion = (key: string): void => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    let active = true;
    void queryClient
      .fetchQuery({
        queryKey: [...dashboardKeys.queues(), 'sales-batch', financialYear],
        queryFn: () => dashboardService.fetchAllSalesQueues(financialYear),
        staleTime: 5 * 60_000,
      })
      .then((batch) => {
        if (!active) return;
        Object.entries(batch).forEach(([endpointKey, rows]) => {
          queryClient.setQueryData(
            dashboardKeys.queue(endpointKey, financialYear),
            rows
          );
        });
      })
      .catch(() => {
        // Individual accordion queries still fall back cleanly on error.
      });
    return () => {
      active = false;
    };
  }, [financialYear]);

  const bannerCompanyName =
    tenant?.name && tenant.name !== 'SYNT SHIPPING'
      ? tenant.name.toUpperCase()
      : 'SJA GLOBAL LOGISTICS PARK PRIVATE LIMITED';

  const renderOperationMode = (
    direction: 'EXPORT' | 'IMPORT',
    modeCode: string
  ): React.ReactNode => {
    const modeKey = `op-${direction}-${modeCode}`;
    const isModeOpen = Boolean(openAccordions[modeKey]);

    return (
      <AccordionSection
        key={modeKey}
        title={modeCode}
        isOpen={isModeOpen}
        onToggle={() => toggleAccordion(modeKey)}
        level={3}
      >
        <div className="space-y-2">
          {OPERATIONAL_STAGES.map((stage) => {
            const stageKey = `${modeKey}-${stage.id}`;
            const isStageOpen = Boolean(openAccordions[stageKey]);

            if (stage.children?.length) {
              return (
                <AccordionSection
                  key={stageKey}
                  title={stage.title}
                  isOpen={isStageOpen}
                  onToggle={() => toggleAccordion(stageKey)}
                  level={4}
                >
                  <div className="space-y-2">
                    {stage.children.map((subStage) => {
                      const subKey = `${stageKey}-${subStage.id}`;
                      const isSubOpen = Boolean(openAccordions[subKey]);
                      const scopedQueue: QueueConfig = {
                        ...subStage,
                        endpointKey: `operations/${direction.toLowerCase()}/${modeCode}/${subStage.endpointKey}`,
                      };

                      return (
                        <AccordionSection
                          key={subKey}
                          title={subStage.title}
                          isOpen={isSubOpen}
                          onToggle={() => toggleAccordion(subKey)}
                          level={4}
                        >
                          <DashboardSectionTable
                            queue={scopedQueue}
                            isOpen={isSubOpen}
                          />
                        </AccordionSection>
                      );
                    })}
                  </div>
                </AccordionSection>
              );
            }

            const scopedQueue: QueueConfig = {
              ...stage,
              endpointKey: `operations/${direction.toLowerCase()}/${modeCode}/${stage.endpointKey}`,
            };

            return (
              <AccordionSection
                key={stageKey}
                title={stage.title}
                isOpen={isStageOpen}
                onToggle={() => toggleAccordion(stageKey)}
                level={4}
              >
                <DashboardSectionTable
                  queue={scopedQueue}
                  isOpen={isStageOpen}
                />
              </AccordionSection>
            );
          })}
        </div>
      </AccordionSection>
    );
  };

  return (
    <div className="space-y-5">
      {/* Modern Hero Header & Segmented View Switcher */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span
              style={{ color: skin.accentBg }}
              className="text-[11px] font-bold uppercase tracking-widest"
            >
              Operations Control Center
            </span>
            <h1 className="mt-1 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
              {bannerCompanyName}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Monitor sales pipelines, export/import shipment stages, and
              accounting queues in real time.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            {/* Financial Year Pill Selector */}
            <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 sm:w-auto sm:justify-start">
              <span className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <label
                  htmlFor="dashboard-fy"
                  className="text-[11px] font-bold uppercase text-slate-500"
                >
                  FY
                </label>
              </span>
              <select
                id="dashboard-fy"
                value={financialYear}
                onChange={(e) =>
                  setFinancialYear(e.target.value as FinancialYear)
                }
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
              >
                {FINANCIAL_YEARS.map((fy) => (
                  <option key={fy} value={fy}>
                    {fy}
                  </option>
                ))}
              </select>
            </div>

            {/* Segmented View Switcher */}
            <div className="grid w-full grid-cols-2 rounded-xl bg-slate-100 p-1 sm:inline-flex sm:w-auto">
              <button
                type="button"
                onClick={() => setViewMode('milestone')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                  viewMode === 'milestone'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Milestone className="h-3.5 w-3.5" />
                MILESTONE VIEW
              </button>
              <button
                type="button"
                onClick={() => setViewMode('detail')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                  viewMode === 'detail'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                DETAIL VIEW
              </button>
            </div>
          </div>
        </div>
      </section>

      {viewMode === 'milestone' ? (
        <MilestoneView />
      ) : (
        <div className="space-y-4">
          {/* CATEGORY 1: SALES */}
          <AccordionSection
            title="SALES"
            isOpen={Boolean(openAccordions['cat-sales'])}
            onToggle={() => toggleAccordion('cat-sales')}
            level={1}
          >
            <div className="space-y-3">
              {SALES_QUEUES.map((queue) => {
                const isOpen = Boolean(openAccordions[queue.id]);
                return (
                  <AccordionSection
                    key={queue.id}
                    title={queue.title}
                    isOpen={isOpen}
                    onToggle={() => toggleAccordion(queue.id)}
                    level={2}
                  >
                    <DashboardSectionTable
                      queue={queue}
                      isOpen={isOpen}
                      onOpenPrintModal={(quotationNo) =>
                        setPrintModalState({ isOpen: true, quotationNo })
                      }
                    />
                  </AccordionSection>
                );
              })}
            </div>
          </AccordionSection>

          {/* CATEGORY 2: OPERATIONS */}
          <AccordionSection
            title="OPERATIONS"
            isOpen={Boolean(openAccordions['cat-operations'])}
            onToggle={() => toggleAccordion('cat-operations')}
            level={1}
          >
            <div className="space-y-3">
              <AccordionSection
                title="EXPORT"
                isOpen={Boolean(openAccordions['op-export'])}
                onToggle={() => toggleAccordion('op-export')}
                level={2}
              >
                <div className="space-y-2.5">
                  {EXPORT_SHIPMENT_MODES.map((mode) =>
                    renderOperationMode('EXPORT', mode)
                  )}
                </div>
              </AccordionSection>

              <AccordionSection
                title="IMPORT"
                isOpen={Boolean(openAccordions['op-import'])}
                onToggle={() => toggleAccordion('op-import')}
                level={2}
              >
                <div className="space-y-2.5">
                  {IMPORT_SHIPMENT_MODES.map((mode) =>
                    renderOperationMode('IMPORT', mode)
                  )}
                </div>
              </AccordionSection>
            </div>
          </AccordionSection>

          {/* CATEGORY 3: ACCOUNTS */}
          <AccordionSection
            title="ACCOUNTS"
            isOpen={Boolean(openAccordions['cat-accounts'])}
            onToggle={() => toggleAccordion('cat-accounts')}
            level={1}
          >
            <div className="space-y-3">
              {ACCOUNTS_QUEUES.map((queue) => {
                const isOpen = Boolean(openAccordions[queue.id]);
                return (
                  <AccordionSection
                    key={queue.id}
                    title={queue.title}
                    isOpen={isOpen}
                    onToggle={() => toggleAccordion(queue.id)}
                    level={2}
                  >
                    <DashboardSectionTable queue={queue} isOpen={isOpen} />
                  </AccordionSection>
                );
              })}
            </div>
          </AccordionSection>
        </div>
      )}

      <PrintOptionsModal
        isOpen={printModalState.isOpen}
        quotationNo={printModalState.quotationNo}
        onClose={() => setPrintModalState({ isOpen: false })}
      />
    </div>
  );
};
