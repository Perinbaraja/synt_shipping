import { create } from 'zustand';
import {
  FinancialYear,
  NavMode,
  SupportedLanguage,
  THEME_SKINS,
  ThemeSkin,
  ThemeSkinId,
} from '../config/themeConfig';

interface ThemeStoreState {
  navMode: NavMode;
  skinId: ThemeSkinId;
  language: SupportedLanguage;
  financialYear: FinancialYear;
  isSettingsOpen: boolean;
  isQuickSearchOpen: boolean;
  isOverlaySidebarOpen: boolean;
  setNavMode: (mode: NavMode) => void;
  setSkinId: (skinId: ThemeSkinId) => void;
  setLanguage: (language: SupportedLanguage) => void;
  setFinancialYear: (fy: FinancialYear) => void;
  setSettingsOpen: (open: boolean) => void;
  setQuickSearchOpen: (open: boolean) => void;
  setOverlaySidebarOpen: (open: boolean) => void;
  getActiveSkin: () => ThemeSkin;
}

function applySkinCssVars(skin: ThemeSkin): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement.style;
  root.setProperty('--skin-banner', skin.bannerBg);
  root.setProperty('--skin-navbar', skin.navbarBg);
  root.setProperty('--skin-accent', skin.accentBg);
}

export const useThemeStore = create<ThemeStoreState>((set, get) => ({
  navMode: 'horizontal',
  skinId: 'navy',
  language: 'ENGLISH',
  financialYear: '2026-27',
  isSettingsOpen: false,
  isQuickSearchOpen: false,
  isOverlaySidebarOpen: false,

  setNavMode: (navMode) => set({ navMode }),
  setSkinId: (skinId) => {
    applySkinCssVars(THEME_SKINS[skinId]);
    set({ skinId });
  },
  setLanguage: (language) => set({ language }),
  setFinancialYear: (financialYear) => set({ financialYear }),
  setSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
  setQuickSearchOpen: (isQuickSearchOpen) => set({ isQuickSearchOpen }),
  setOverlaySidebarOpen: (isOverlaySidebarOpen) => set({ isOverlaySidebarOpen }),
  getActiveSkin: () => THEME_SKINS[get().skinId],
}));
