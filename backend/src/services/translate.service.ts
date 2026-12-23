const LANG_CODE_MAP: Record<string, string> = {
  ENGLISH: 'en',
  FRENCH: 'fr',
  ARABIC: 'ar',
  CHINESE: 'zh-CN',
  GERMAN: 'de',
  HINDI: 'hi',
  PORTUGUESE: 'pt',
  SPANISH: 'es',
  BENGALI: 'bn',
  TELUGU: 'te',
  TAMIL: 'ta',
};

const translationCache = new Map<string, Map<string, string>>();

function getLangCache(langCode: string): Map<string, string> {
  let cache = translationCache.get(langCode);
  if (!cache) {
    cache = new Map<string, string>();
    translationCache.set(langCode, cache);
  }
  return cache;
}

async function translateSingle(
  text: string,
  targetCode: string
): Promise<string> {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
      targetCode
    )}&dt=t&q=${encodeURIComponent(text)}`;
    const response = await fetch(url, {
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) return text;
    const json = (await response.json()) as unknown;
    if (!Array.isArray(json) || !Array.isArray(json[0])) return text;
    const translated = (json[0] as unknown[])
      .map((part) =>
        Array.isArray(part) && typeof part[0] === 'string' ? part[0] : ''
      )
      .join('')
      .trim();
    return translated || text;
  } catch {
    return text;
  }
}

export async function translateBatch(
  targetLanguage: string,
  texts: string[]
): Promise<Record<string, string>> {
  const normalizedLang = targetLanguage.trim().toUpperCase();
  const targetCode = LANG_CODE_MAP[normalizedLang];

  const result: Record<string, string> = {};
  if (!targetCode || targetCode === 'en') {
    texts.forEach((t) => {
      result[t] = t;
    });
    return result;
  }

  const cache = getLangCache(targetCode);
  const missing: string[] = [];

  for (const raw of texts) {
    const text = raw.trim();
    if (!text) continue;
    const cached = cache.get(text);
    if (cached) {
      result[raw] = cached;
    } else if (!missing.includes(text)) {
      missing.push(text);
    }
  }

  const CONCURRENCY = 8;
  for (let i = 0; i < missing.length; i += CONCURRENCY) {
    const chunk = missing.slice(i, i + CONCURRENCY);
    const translatedChunk = await Promise.all(
      chunk.map((item) => translateSingle(item, targetCode))
    );
    chunk.forEach((original, idx) => {
      const translated = translatedChunk[idx] ?? original;
      cache.set(original, translated);
    });
  }

  for (const raw of texts) {
    const text = raw.trim();
    if (!text) continue;
    result[raw] = cache.get(text) ?? raw;
  }

  return result;
}
