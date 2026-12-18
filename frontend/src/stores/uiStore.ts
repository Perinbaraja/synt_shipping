import { create } from 'zustand';

export type ModalId = string | null;

interface UiStoreState {
  isSidebarCollapsed: boolean;
  activeModal: ModalId;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
}

/**
 * Client-only UI state store (sidebar layout, modals, UI preferences).
 * Server/API data must stay in TanStack Query, not in this store.
 */
export const useUiStore = create<UiStoreState>((set) => ({
  isSidebarCollapsed: false,
  activeModal: null,

  toggleSidebar: () =>
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

  setSidebarCollapsed: (collapsed) => set({ isSidebarCollapsed: collapsed }),

  openModal: (modalId) => set({ activeModal: modalId }),

  closeModal: () => set({ activeModal: null }),
}));
