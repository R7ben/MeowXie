// The player's budget and currency, for display only.
// Game maths stays in units where a run starts at START.money (35).
// Shown money = units x budget / 35. This is a scale, not a currency conversion.

import { START } from './data.js';

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'MYR', 'SGD', 'IDR', 'CAD', 'AUD'];
export const BUDGET_MIN = 1;
export const BUDGET_MAX = 10000000;
const DEFAULT_BUDGET = START.money;
const FALLBACK_CURRENCY = 'USD';
const KEYS = { budget: 'meowxie-budget', currency: 'meowxie-currency' };

const REGION_CURRENCY = { US: 'USD', GB: 'GBP', IN: 'INR', MY: 'MYR', SG: 'SGD', ID: 'IDR', CA: 'CAD', AU: 'AUD' };
const EURO_REGIONS = ['AT', 'BE', 'HR', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PT', 'SK', 'SI', 'ES'];

function locale() {
  return (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
}

// Guesses from the browser's language region, e.g. en-IN -> INR, id -> IDR. Falls back to USD.
export function guessCurrency(languages = (typeof navigator !== 'undefined' && navigator.languages) || []) {
  for (const tag of languages) {
    let region = '';
    try { region = new Intl.Locale(tag).maximize().region || ''; } catch { continue; }
    if (REGION_CURRENCY[region]) return REGION_CURRENCY[region];
    if (EURO_REGIONS.includes(region)) return 'EUR';
  }
  return FALLBACK_CURRENCY;
}

function stored(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function store(key, value) {
  try { localStorage.setItem(key, String(value)); } catch { /* storage blocked */ }
}

// Returns a budget number, or null if the text isn't a budget from 1 to 10,000,000.
export function parseBudget(text) {
  const clean = String(text ?? '').trim().replace(/[\s,_]/g, '');
  if (!/^\d+(\.\d+)?$/.test(clean)) return null;
  const n = Math.round(Number(clean) * 100) / 100;
  return n >= BUDGET_MIN && n <= BUDGET_MAX ? n : null;
}

let budget = parseBudget(stored(KEYS.budget)) ?? DEFAULT_BUDGET;
let currency = CURRENCIES.includes(stored(KEYS.currency)) ? stored(KEYS.currency) : guessCurrency();

export function getBudget() { return budget; }
export function getCurrency() { return currency; }

export function setBudget(value) {
  const n = parseBudget(value);
  if (n === null) return false;
  budget = n;
  store(KEYS.budget, n);
  return true;
}

export function setCurrency(code) {
  if (!CURRENCIES.includes(code)) return false;
  currency = code;
  store(KEYS.currency, code);
  return true;
}

// Formats game units as the player's money. No decimals for budgets of 35 or more;
// below that, up to two (none when the amount is whole).
export function formatMoney(units) {
  const amount = (units * budget) / START.money;
  const rounded = Math.round(amount * 100) / 100;
  const digits = budget >= START.money || Number.isInteger(rounded) ? 0 : 2;
  return new Intl.NumberFormat(locale(), {
    style: 'currency', currency, currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: digits, maximumFractionDigits: digits
  }).format(digits === 0 ? Math.round(amount) : rounded);
}

// Plain number with the reader's grouping, e.g. for the budget limits message.
export function formatNumber(n) {
  return new Intl.NumberFormat(locale()).format(n);
}
