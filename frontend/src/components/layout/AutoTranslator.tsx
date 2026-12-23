import React, { useEffect, useRef } from 'react';
import { SupportedLanguage } from '../../config/themeConfig';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTranslationStore } from '../../stores/useTranslationStore';

const LANG_HTML_CODE: Record<SupportedLanguage, string> = {
  ENGLISH: 'en',
  FRENCH: 'fr',
  ARABIC: 'ar',
  CHINESE: 'zh',
  GERMAN: 'de',
  HINDI: 'hi',
  PORTUGUESE: 'pt',
  SPANISH: 'es',
  BENGALI: 'bn',
  TELUGU: 'te',
  TAMIL: 'ta',
};

const originalTextMap = new WeakMap<Text, string>();

type TrackedText = Text & { __syntOrig?: string };

function getOriginalText(node: Text): string | undefined {
  return originalTextMap.get(node) ?? (node as TrackedText).__syntOrig;
}

function setOriginalText(node: Text, value: string): void {
  originalTextMap.set(node, value);
  (node as TrackedText).__syntOrig = value;
}
const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'TEXTAREA',
  'INPUT',
  'SELECT',
  'OPTION',
  'CODE',
  'KBD',
  'NOSCRIPT',
]);

function shouldSkipElement(el: Element | null): boolean {
  let current: Element | null = el;
  while (current) {
    if (SKIP_TAGS.has(current.tagName)) return true;
    if (
      current.getAttribute('translate') === 'no' ||
      current.classList.contains('notranslate')
    ) {
      return true;
    }
    if (current.tagName === 'TD' && current.closest('tbody')) {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

function isTranslatableText(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 3 || trimmed.length > 180) return false;
  if (!/[A-Za-z]/.test(trimmed)) return false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return false;
  if (/^https?:\/\//i.test(trimmed)) return false;
  if (/[^\x00-\x7F]/.test(trimmed)) return false;
  return true;
}

function collectTextNodes(root: Node): Text[] {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || shouldSkipElement(parent)) {
        return NodeFilter.FILTER_REJECT;
      }
      if (!node.nodeValue || !node.nodeValue.trim()) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let current = walker.nextNode();
  while (current) {
    nodes.push(current as Text);
    current = walker.nextNode();
  }
  return nodes;
}

export const AutoTranslator: React.FC = () => {
  const language = useThemeStore((s) => s.language);
  const getDictionary = useTranslationStore((s) => s.getDictionary);
  const translateMissing = useTranslationStore((s) => s.translateMissing);

  const isMutatingDomRef = useRef(false);
  const runVersionRef = useRef(0);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.lang = LANG_HTML_CODE[language] ?? 'en';
    document.documentElement.dir = language === 'ARABIC' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return;

    const currentVersion = ++runVersionRef.current;

    const mutateNodes = (fn: () => void) => {
      isMutatingDomRef.current = true;
      try {
        fn();
      } finally {
        isMutatingDomRef.current = false;
      }
    };

    const applyTranslations = async (
      targetLang: SupportedLanguage,
      version: number
    ) => {
      const textNodes = collectTextNodes(root);

      if (targetLang === 'ENGLISH') {
        const allDicts = useTranslationStore.getState().dictionaries;
        const reverseMap = new Map<string, string>();
        Object.values(allDicts).forEach((dict) => {
          if (!dict) return;
          Object.entries(dict).forEach(([en, tr]) => {
            if (tr && tr !== en) {
              reverseMap.set(tr, en);
            }
          });
        });

        mutateNodes(() => {
          textNodes.forEach((node) => {
            const orig = getOriginalText(node);
            if (orig !== undefined) {
              if (node.nodeValue !== orig) {
                node.nodeValue = orig;
              }
              return;
            }
            const currentVal = node.nodeValue ?? '';
            const trimmed = currentVal.trim();
            const restored = reverseMap.get(trimmed);
            if (restored) {
              node.nodeValue = currentVal.replace(trimmed, restored);
            }
          });
        });
        return;
      }

      const dict = getDictionary(targetLang);
      const missingSet = new Set<string>();
      const pendingNodes: { node: Text; orig: string; trimmed: string }[] = [];

      mutateNodes(() => {
        for (const node of textNodes) {
          let orig = getOriginalText(node);
          if (orig === undefined) {
            orig = node.nodeValue ?? '';
            if (!isTranslatableText(orig)) continue;
            setOriginalText(node, orig);
          }

          const trimmed = orig.trim();
          if (!isTranslatableText(trimmed)) continue;

          const cached = dict[trimmed];
          if (cached !== undefined) {
            const updated = orig.replace(trimmed, cached);
            if (node.nodeValue !== updated) {
              node.nodeValue = updated;
            }
          } else {
            // Temporarily restore original English while fetching the new language
            if (node.nodeValue !== orig) {
              node.nodeValue = orig;
            }
            missingSet.add(trimmed);
            pendingNodes.push({ node, orig, trimmed });
          }
        }
      });

      if (missingSet.size === 0) return;

      try {
        const updatedDict = await translateMissing(
          targetLang,
          Array.from(missingSet)
        );

        if (
          runVersionRef.current !== version ||
          useThemeStore.getState().language !== targetLang
        ) {
          return;
        }

        mutateNodes(() => {
          pendingNodes.forEach(({ node, orig, trimmed }) => {
            const translated = updatedDict[trimmed];
            if (translated && node.isConnected) {
              const updated = orig.replace(trimmed, translated);
              if (node.nodeValue !== updated) {
                node.nodeValue = updated;
              }
            }
          });
        });
      } catch {
        // Silently ignore transient translation errors
      }
    };

    void applyTranslations(language, currentVersion);

    const observer = new MutationObserver(() => {
      if (isMutatingDomRef.current) return;
      const activeLang = useThemeStore.getState().language;
      if (activeLang === 'ENGLISH') return;
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
      debounceRef.current = window.setTimeout(() => {
        void applyTranslations(
          useThemeStore.getState().language,
          runVersionRef.current
        );
      }, 250);
    });

    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, [language, getDictionary, translateMissing]);

  return null;
};
