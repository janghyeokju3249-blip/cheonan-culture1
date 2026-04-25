// ============================================
// i18n — Internationalization
// ============================================

let currentLang = 'ko';
let translations = {};
let loadedLocales = new Set();

const localeFiles = {
  ko: 'locale/ko.json',
  en: 'locale/en.json',
  ja: 'locale/ja.json',
  zh: 'locale/zh.json',
};

// Load a single locale file
async function loadLocale(lang) {
  if (loadedLocales.has(lang)) return;
  try {
    const res = await fetch(localeFiles[lang]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    translations[lang] = await res.json();
    loadedLocales.add(lang);
  } catch (err) {
    console.warn(`Failed to load locale ${lang}:`, err);
    translations[lang] = {};
  }
}

// Get nested translation by key path
function getTranslation(lang, key) {
  const keys = key.split('.');
  let value = translations[lang];
  for (const k of keys) {
    if (value == null) return null;
    value = value[k];
  }
  return value;
}

// Translate all [data-i18n] elements
export function applyTranslations(lang = currentLang) {
  currentLang = lang;

  // Update lang attribute
  document.documentElement.lang = lang;

  // Translate elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const text = getTranslation(lang, key);
    if (text) el.textContent = text;
  });

  // Translate placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    const text = getTranslation(lang, key);
    if (text) el.placeholder = text;
  });

  // Update language toggle display
  const langLabels = { ko: '한국어', en: 'English', ja: '日本語', zh: '中文' };
  const langFlags = { ko: '🇰🇷', en: '🇺🇸', ja: '🇯🇵', zh: '🇨🇳' };

  const toggle = document.getElementById('langToggle');
  if (toggle) {
    toggle.querySelector('.lang-current').textContent = langLabels[lang];
    toggle.querySelector('.lang-flag').textContent = langFlags[lang];
  }

  // Mark active option
  document.querySelectorAll('.lang-option').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  // Update URL param without reload
  const url = new URL(window.location);
  url.searchParams.set('lang', lang);
  window.history.replaceState({}, '', url);

  // Persist
  localStorage.setItem('lang', lang);
}

// Initialize i18n
export async function initI18n() {
  const params = new URLSearchParams(window.location.search);
  const lang = params.get('lang') || localStorage.getItem('lang') || 'ko';
  currentLang = lang;

  // Load all locales upfront
  await Promise.all([loadLocale('ko'), loadLocale('en'), loadLocale('ja'), loadLocale('zh')]);

  applyTranslations(lang);
}

// Change language
export async function changeLang(lang) {
  await loadLocale(lang);
  applyTranslations(lang);
}

// Get current language
export function getCurrentLang() {
  return currentLang;
}

// Get translation for a key (for JS use)
export function t(key) {
  return getTranslation(currentLang, key) || getTranslation('ko', key) || key;
}
