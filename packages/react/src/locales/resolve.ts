import enUS from './en-US.json';
import { getMessage } from './lookup';
import type { LeafTranslations, LocaleMessages, TranslationKey } from './types';
import zhCN from './zh-CN.json';

export { getMessage };

// 默认仅同步内置 en-US（回退模板）与 zh-CN（默认语言），其余语言包按需动态加载以缩减首屏 JS 体积。
const syncBuiltins: Readonly<Record<string, LocaleMessages>> = {
  'en-US': enUS,
  'zh-CN': zhCN,
};

const lazyBuiltinLoaders: Readonly<
  Record<string, () => Promise<{ default: LocaleMessages } | LocaleMessages>>
> = {
  'zh-TW': () => import('./zh-TW.json'),
  'ja-JP': () => import('./ja-JP.json'),
  'ko-KR': () => import('./ko-KR.json'),
};

const loadedBuiltins = new Map<string, LocaleMessages>();
const pendingBuiltins = new Map<string, Promise<LocaleMessages | null>>();
const emptyTranslations: LeafTranslations = {};
type Group = keyof LocaleMessages;

function getLoadedBuiltin(language: string): LocaleMessages | undefined {
  return syncBuiltins[language] ?? loadedBuiltins.get(language);
}

/** 返回语言链中需要按需加载的内置语言标签（已同步内置、已缓存或已完整覆盖的不重复加载）。 */
export function getPendingBuiltinLocales(
  chain: readonly string[],
  translations: LeafTranslations = emptyTranslations,
): readonly string[] {
  const missing: string[] = [];
  for (const language of chain) {
    if (!lazyBuiltinLoaders[language] || loadedBuiltins.has(language)) continue;
    const supplied = translations[language];
    if (supplied && isCompleteTranslation(supplied)) continue;
    if (!missing.includes(language)) missing.push(language);
  }
  return missing;
}

function isCompleteTranslation(resource: LeafTranslations[string]): boolean {
  if (!resource || typeof resource !== 'object') return false;
  for (const group of Object.keys(enUS) as Group[]) {
    const content = resource[group] as Record<string, unknown> | undefined;
    if (!content || typeof content !== 'object' || Array.isArray(content)) return false;
    for (const key of Object.keys(enUS[group])) {
      if (content[key] === undefined) return false;
    }
  }
  return true;
}

/** 按需动态加载内置扩展语言包（zh-TW / ja-JP / ko-KR）并缓存结果。 */
export function loadBuiltinLocale(language: string): Promise<LocaleMessages | null> {
  const ready = getLoadedBuiltin(language);
  if (ready) return Promise.resolve(ready);
  const loader = lazyBuiltinLoaders[language];
  if (!loader) return Promise.resolve(null);
  const existing = pendingBuiltins.get(language);
  if (existing) return existing;
  const task = loader()
    .then((mod) => {
      const messages = ('default' in mod ? mod.default : mod) as LocaleMessages;
      loadedBuiltins.set(language, messages);
      return messages;
    })
    .catch(() => null)
    .finally(() => {
      pendingBuiltins.delete(language);
    });
  pendingBuiltins.set(language, task);
  return task;
}

/** Only explicit tags participate; no implicit language or region matching. */
export function localeChain(locale: string | readonly string[]): readonly string[] {
  const values = typeof locale === 'string' ? [locale] : locale;
  if (values.length === 0)
    throw new RangeError('ConfigProvider locale must contain at least one language tag.');
  return Intl.getCanonicalLocales([...values]);
}

/** Pure per-scope merge. Arrays are atomic and undefined never erases inherited entries. */
export function mergeTranslations(
  parent: LeafTranslations,
  own: LeafTranslations | undefined,
): LeafTranslations {
  if (!own || Object.keys(own).length === 0) return parent;
  const merged: Record<string, Record<string, unknown>> = { ...parent };
  for (const [tag, resource] of Object.entries(own)) {
    const language = localeChain(tag)[0] as string;
    const previous = merged[language];
    const groups: Record<string, unknown> = { ...previous };
    // Ignore unknown keys at runtime. JSON Schema and the public type catch them in authoring.
    for (const group of Object.keys(enUS) as Group[]) {
      const content = resource?.[group];
      if (!content || typeof content !== 'object' || Array.isArray(content)) continue;
      const entries: Record<string, unknown> = { ...(groups[group] as object) };
      for (const key of Object.keys(enUS[group])) {
        const value = (content as Record<string, unknown>)[key];
        const template = (enUS[group] as Record<string, unknown>)[key];
        if (typeof template === 'string' && typeof value === 'string') entries[key] = value;
        else if (
          Array.isArray(template) &&
          Array.isArray(value) &&
          value.length === template.length &&
          value.every((entry) => typeof entry === 'string')
        )
          entries[key] = value;
      }
      groups[group] = entries;
    }
    merged[language] = groups;
  }
  return merged as LeafTranslations;
}

/** Resolve each entry once per Provider update, preserving the source language for plurals. */
export function resolveTranslations(
  chain: readonly string[],
  translations: LeafTranslations = emptyTranslations,
) {
  const result: Record<string, Record<string, unknown>> = {};
  const messageLocales: Partial<Record<TranslationKey, string>> = {};
  for (const group of Object.keys(enUS) as Group[]) {
    const entries: Record<string, unknown> = {};
    for (const key of Object.keys(enUS[group])) {
      let value: unknown;
      let source = 'en-US';
      for (const language of chain) {
        const custom = translations[language]?.[group] as Record<string, unknown> | undefined;
        const builtin = getLoadedBuiltin(language)?.[group] as Record<string, unknown> | undefined;
        value = custom?.[key] ?? builtin?.[key];
        if (value !== undefined) {
          source = language;
          break;
        }
      }
      entries[key] = value ?? (enUS[group] as Record<string, unknown>)[key];
      if (source !== chain[0]) messageLocales[`${group}.${key}` as TranslationKey] = source;
    }
    result[group] = entries;
  }
  // Every group and entry above comes from the complete English template.
  return {
    messages: result as unknown as LocaleMessages,
    messageLocales,
    fallbackMessages: enUS as LocaleMessages,
  };
}

export function getEnglishMessage(key: TranslationKey) {
  return getMessage(enUS, key);
}
