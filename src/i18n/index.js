import en from './en.js';
import el from './el.js';

// Tiny translation layer, no libraries: dictionaries of templates with {placeholders}.
export const LANGUAGES = [
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'el', label: 'ΕΛ', name: 'Ελληνικά' },
];

const DICTIONARIES = { en, el };
const STORAGE_KEY = 'oop-garage.language';

// translate('el', 'objects.inMemory', { count: 3 }) -> "3 στη μνήμη"
// A parameter may itself be a { key, params } message, translated recursively.
export function translate(language, key, params = {}) {
  const template = DICTIONARIES[language]?.[key] ?? en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name) => {
    const value = params[name];
    if (value && typeof value === 'object' && 'key' in value) return translate(language, value.key, value.params);
    return value === undefined ? match : String(value);
  });
}

// Content written in both languages inside JSON: { "en": ..., "el": ... }.
export function localized(language, value) {
  if (value && typeof value === 'object' && !Array.isArray(value) && 'en' in value) {
    return value[language] ?? value.en;
  }
  return value;
}

// A frame message is a list of segments: { key, params } or { localized: { en, el } }.
export function formatMessage(language, segments) {
  return segments
    .map((segment) => (segment.localized ? localized(language, segment.localized) : translate(language, segment.key, segment.params)))
    .join('');
}

// Saved choice first, then the browser language, then English.
export function initialLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved in DICTIONARIES) return saved;
  } catch {
    // Storage can be unavailable (private mode, tests): fall through.
  }
  return typeof navigator !== 'undefined' && navigator.language?.startsWith('el') ? 'el' : 'en';
}

export function saveLanguage(language) {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Not critical: the choice just will not be remembered.
  }
}

export const DICTIONARY_KEYS = { en: Object.keys(en), el: Object.keys(el) };