import React from 'react';
import { LayoutDashboard, Package, Truck } from 'lucide-react';
import { useTenant } from '../../hooks/useTenant';
import { useUiStore } from '../../stores/uiStore';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard, active: true },
  { label: 'Shipments', icon: Package, active: false },
  { label: 'Fleet', icon: Truck, active: false },
];

export const Sidebar: React.FC = () => {
  const { tenant } = useTenant();
  const isCollapsed = useUiStore((state) => state.isSidebarCollapsed);

  return (
    <aside
      className={`hidden shrink-0 border-r border-gray-200 bg-white transition-all duration-200 md:flex md:flex-col ${
        isCollapsed ? 'w-16' : 'w-60'
      }`}
    >
      <div className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                item.active
                  ? 'bg-synt-primary/10 text-synt-primary'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isCollapsed ? <span>{item.label}</span> : null}
            </div>
          );
        })}
      </div>

      {!isCollapsed && tenant ? (
        <div className="border-t border-gray-100 p-4 text-[11px] text-gray-400">
          Workspace: <span className="font-semibold text-gray-600">{tenant.name}</span>
        </div>
      ) : null}
    </aside>
  );
};
