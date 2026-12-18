import { create } from 'zustand';
import { apiClient } from '../services/apiClient';

export interface WorkspaceTab {
  id: string;
  title: string;
  moduleKey: string;
  closable: boolean;
  isDirty: boolean;
  params?: Record<string, string>;
}

interface TabStoreState {
  tabs: WorkspaceTab[];
  activeTabId: string;
  openTab: (tab: Omit<WorkspaceTab, 'closable' | 'isDirty'>) => void;
  closeTab: (id: string) => void;
  closeAllTabs: () => void;
  setActiveTab: (id: string) => void;
  setTabDirty: (id: string, isDirty: boolean) => void;
  hasUnsavedChanges: () => boolean;
}

const HOME_TAB: WorkspaceTab = {
  id: 'dashboard',
  title: 'DASHBOARD',
  moduleKey: 'DASHBOARD',
  closable: false,
  isDirty: false,
};

function auditModuleSession(moduleKey: string, title: string): void {
  void apiClient
    .post('/admin/createModuleSessionAudit', {
      moduleKey,
      title,
      openedAt: new Date().toISOString(),
    })
    .catch(() => {
      // Audit logging is best-effort and must not block navigation.
    });
}

export const useTabStore = create<TabStoreState>((set, get) => ({
  tabs: [HOME_TAB],
  activeTabId: HOME_TAB.id,

  openTab: (incoming) => {
    const existing = get().tabs.find((t) => t.id === incoming.id);
    if (existing) {
      set({ activeTabId: existing.id });
      auditModuleSession(existing.moduleKey, existing.title);
      return;
    }

    const newTab: WorkspaceTab = {
      ...incoming,
      closable: true,
      isDirty: false,
    };

    set((state) => ({
      tabs: [...state.tabs, newTab],
      activeTabId: newTab.id,
    }));

    auditModuleSession(newTab.moduleKey, newTab.title);
  },

  closeTab: (id) => {
    if (id === HOME_TAB.id) {
      return;
    }

    set((state) => {
      const idx = state.tabs.findIndex((t) => t.id === id);
      const nextTabs = state.tabs.filter((t) => t.id !== id);
      let nextActiveId = state.activeTabId;

      if (state.activeTabId === id) {
        const fallback = nextTabs[Math.max(0, idx - 1)] ?? HOME_TAB;
        nextActiveId = fallback.id;
      }

      return {
        tabs: nextTabs,
        activeTabId: nextActiveId,
      };
    });
  },

  closeAllTabs: () => {
    set({
      tabs: [HOME_TAB],
      activeTabId: HOME_TAB.id,
    });
  },

  setActiveTab: (id) => {
    set({ activeTabId: id });
  },

  setTabDirty: (id, isDirty) => {
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === id ? { ...t, isDirty } : t)),
    }));
  },

  hasUnsavedChanges: () => get().tabs.some((t) => t.isDirty),
}));
