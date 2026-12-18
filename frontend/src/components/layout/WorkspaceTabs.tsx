import React, { useEffect, useState } from 'react';
import { Home, X } from 'lucide-react';
import { useTabStore } from '../../stores/useTabStore';
import { useThemeStore } from '../../stores/useThemeStore';

export const WorkspaceTabs: React.FC = () => {
  const tabs = useTabStore((s) => s.tabs);
  const activeTabId = useTabStore((s) => s.activeTabId);
  const setActiveTab = useTabStore((s) => s.setActiveTab);
  const closeTab = useTabStore((s) => s.closeTab);
  const closeAllTabs = useTabStore((s) => s.closeAllTabs);
  const hasUnsavedChanges = useTabStore((s) => s.hasUnsavedChanges);
  const skin = useThemeStore((s) => s.getActiveSkin());

  const [confirmCloseAll, setConfirmCloseAll] = useState(false);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent): void => {
      if (hasUnsavedChanges()) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges, tabs]);

  const closableCount = tabs.filter((t) => t.closable).length;

  return (
    <>
      <div
        style={{ backgroundColor: skin.tabBarBg }}
        className="flex items-center justify-between border-b border-slate-200 px-4 py-1.5 sm:px-6"
      >
        <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            const isHome = tab.id === 'dashboard';

            return (
              <div
                key={tab.id}
                className={`group flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="flex items-center gap-1.5 focus:outline-none"
                  title={tab.title}
                >
                  {isHome ? (
                    <>
                      <Home
                        className="h-3.5 w-3.5"
                        style={isActive ? { color: skin.accentBg } : undefined}
                        aria-label="Dashboard Home"
                      />
                      <span>Dashboard</span>
                    </>
                  ) : (
                    <span className="max-w-[140px] truncate sm:max-w-none">
                      {tab.title}
                    </span>
                  )}
                  {tab.isDirty ? (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-amber-500"
                      title="Unsaved changes"
                    />
                  ) : null}
                </button>

                {tab.closable ? (
                  <button
                    type="button"
                    onClick={() => closeTab(tab.id)}
                    aria-label={`Close ${tab.title}`}
                    className="ml-0.5 rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                  >
                    <X className="h-3 w-3" />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            if (closableCount > 0) setConfirmCloseAll(true);
          }}
          disabled={closableCount === 0}
          title="Close All Tabs"
          aria-label="Close all tabs"
          className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X className="h-3 w-3" />
          <span className="hidden sm:inline">Close All</span>
        </button>
      </div>

      {confirmCloseAll ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-900">
              Close All Open Tabs?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {hasUnsavedChanges()
                ? 'One or more open tabs contain unsaved changes. Closing all tabs will discard unsaved form inputs.'
                : `Close all ${closableCount} open module tab(s) and return to Dashboard?`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmCloseAll(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  closeAllTabs();
                  setConfirmCloseAll(false);
                }}
                className="rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Close All
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};
