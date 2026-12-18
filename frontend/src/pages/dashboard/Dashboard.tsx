import React from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { DashboardPage } from '../../features/dashboard/DashboardPage';
import { ModuleTabView } from '../../features/dashboard/ModuleTabView';
import { useTabStore } from '../../stores/useTabStore';

export const Dashboard: React.FC = () => {
  const tabs = useTabStore((s) => s.tabs);
  const activeTabId = useTabStore((s) => s.activeTabId);

  return (
    <AppShell>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId;
        return (
          <div key={tab.id} className={isActive ? 'block' : 'hidden'}>
            {tab.id === 'dashboard' ? (
              <DashboardPage />
            ) : (
              <ModuleTabView tab={tab} />
            )}
          </div>
        );
      })}
    </AppShell>
  );
};

export default Dashboard;
