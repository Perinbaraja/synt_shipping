export type NavMode = 'horizontal' | 'overlay';

export type ThemeSkinId =
  | 'navy'
  | 'blue'
  | 'emerald'
  | 'teal'
  | 'violet'
  | 'orange'
  | 'pink'
  | 'black';

export interface ThemeSkin {
  id: ThemeSkinId;
  label: string;
  swatch: string;
  bannerBg: string;
  navbarBg: string;
  tableHeaderBg: string;
  tabBarBg: string;
  accentBg: string;
}

export const THEME_SKINS: Record<ThemeSkinId, ThemeSkin> = {
  navy: {
    id: 'navy',
    label: 'Royal Indigo',
    swatch: '#4f46e5',
    bannerBg: '#1e1b4b',
    navbarBg: '#312e81',
    tableHeaderBg: '#eef2ff',
    tabBarBg: '#f1f5f9',
    accentBg: '#4f46e5',
  },
  blue: {
    id: 'blue',
    label: 'Oceanic Blue',
    swatch: '#0284c7',
    bannerBg: '#0c4a6e',
    navbarBg: '#0369a1',
    tableHeaderBg: '#f0f9ff',
    tabBarBg: '#f1f5f9',
    accentBg: '#0284c7',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald Forest',
    swatch: '#059669',
    bannerBg: '#064e3b',
    navbarBg: '#047857',
    tableHeaderBg: '#ecfdf5',
    tabBarBg: '#f1f5f9',
    accentBg: '#059669',
  },
  teal: {
    id: 'teal',
    label: 'Arctic Teal',
    swatch: '#0d9488',
    bannerBg: '#134e4a',
    navbarBg: '#0f766e',
    tableHeaderBg: '#f0fdfa',
    tabBarBg: '#f1f5f9',
    accentBg: '#0d9488',
  },
  violet: {
    id: 'violet',
    label: 'Royal Violet',
    swatch: '#7c3aed',
    bannerBg: '#4c1d95',
    navbarBg: '#6d28d9',
    tableHeaderBg: '#f5f3ff',
    tabBarBg: '#f1f5f9',
    accentBg: '#7c3aed',
  },
  orange: {
    id: 'orange',
    label: 'Sunset Copper',
    swatch: '#ea580c',
    bannerBg: '#7c2d12',
    navbarBg: '#c2410c',
    tableHeaderBg: '#fff7ed',
    tabBarBg: '#f1f5f9',
    accentBg: '#ea580c',
  },
  pink: {
    id: 'pink',
    label: 'Crimson Rose',
    swatch: '#e11d48',
    bannerBg: '#881337',
    navbarBg: '#be123c',
    tableHeaderBg: '#fff1f2',
    tabBarBg: '#f1f5f9',
    accentBg: '#e11d48',
  },
  black: {
    id: 'black',
    label: 'Midnight Slate',
    swatch: '#334155',
    bannerBg: '#0f172a',
    navbarBg: '#1e293b',
    tableHeaderBg: '#f8fafc',
    tabBarBg: '#f1f5f9',
    accentBg: '#334155',
  },
};

export const SUPPORTED_LANGUAGES = [
  'ENGLISH',
  'FRENCH',
  'ARABIC',
  'CHINESE',
  'GERMAN',
  'HINDI',
  'PORTUGUESE',
  'SPANISH',
  'BENGALI',
  'TELUGU',
  'TAMIL',
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const FINANCIAL_YEARS = ['2024-25', '2025-26', '2026-27'] as const;
export type FinancialYear = (typeof FINANCIAL_YEARS)[number];

export const QUICK_SEARCH_FIELDS = [
  'Booking No (Booking)',
  'Enquiry No (Sales)',
  'Quotation No (Sales)',
  'Lead Company (Sales)',
  'Contract No (Sales)',
  'HBL No (Export)',
  'MBL No (Export)',
  'AWB No (Export)',
  'Shipping Bill No (Export)',
  'Container No (Operations)',
  'Job No (Customs)',
  'Bill of Entry No (Import)',
  'HBL No (Import)',
  'MBL No (Import)',
  'Consol No (Consolidation)',
  'Invoice No (Accounts)',
  'Voucher No (Accounts)',
  'Payment Indent No (Accounts)',
  'Shipper Name (Party)',
  'Consignee Name (Party)',
  'Liner Booking No (Liner)',
] as const;

export type QuickSearchField = (typeof QUICK_SEARCH_FIELDS)[number];

