import { create } from 'zustand';
import { SupportedLanguage } from '../config/themeConfig';
import { apiClient } from '../services/apiClient';
import { ApiSuccessResponse } from '../types/auth.types';

interface TranslationStoreState {
  dictionaries: Partial<Record<SupportedLanguage, Record<string, string>>>;
  getDictionary: (language: SupportedLanguage) => Record<string, string>;
  translateMissing: (
    language: SupportedLanguage,
    texts: string[]
  ) => Promise<Record<string, string>>;
}

const inFlightByLang = new Map<SupportedLanguage, Set<string>>();

function loadFromStorage(language: SupportedLanguage): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(`synt_tr_${language}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

function saveToStorage(
  language: SupportedLanguage,
  dict: Record<string, string>
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`synt_tr_${language}`, JSON.stringify(dict));
  } catch {
    // Ignore storage quota errors
  }
}

export const useTranslationStore = create<TranslationStoreState>((set, get) => ({
  dictionaries: {},

  getDictionary: (language) => {
    const existing = get().dictionaries[language];
    if (existing) return existing;
    const loaded = loadFromStorage(language);
    set((state) => ({
      dictionaries: {
        ...state.dictionaries,
        [language]: loaded,
      },
    }));
    return loaded;
  },

  translateMissing: async (language, texts) => {
    if (language === 'ENGLISH' || texts.length === 0) {
      return {};
    }

    const currentDict = get().getDictionary(language);
    let inFlight = inFlightByLang.get(language);
    if (!inFlight) {
      inFlight = new Set<string>();
      inFlightByLang.set(language, inFlight);
    }

    const toFetch = texts.filter(
      (txt) => currentDict[txt] === undefined && !inFlight.has(txt)
    );

    if (toFetch.length === 0) {
      return currentDict;
    }

    toFetch.forEach((txt) => inFlight.add(txt));

    try {
      const mergedAdditions: Record<string, string> = {};
      const CHUNK_SIZE = 100;

      for (let i = 0; i < toFetch.length; i += CHUNK_SIZE) {
        const chunk = toFetch.slice(i, i + CHUNK_SIZE);
        const response = await apiClient.post<
          ApiSuccessResponse<Record<string, string>>
        >('/public/translate', {
          targetLanguage: language,
          texts: chunk,
        });
        Object.entries(response.data.data).forEach(([src, tr]) => {
          mergedAdditions[src] = tr || src;
        });
      }

      const latestDict = {
        ...(get().dictionaries[language] ?? {}),
        ...mergedAdditions,
      };
      saveToStorage(language, latestDict);
      set((state) => ({
        dictionaries: {
          ...state.dictionaries,
          [language]: latestDict,
        },
      }));
      return latestDict;
    } finally {
      toFetch.forEach((txt) => inFlight.delete(txt));
    }
  },
}));
