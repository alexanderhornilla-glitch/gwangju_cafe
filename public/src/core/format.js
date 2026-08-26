import { environment } from '../config/environment.js';

const money = new Intl.NumberFormat(environment.locale, { style: 'currency', currency: environment.currency, minimumFractionDigits: 2 });
const dateTime = new Intl.DateTimeFormat(environment.locale, { dateStyle: 'medium', timeStyle: 'short' });
const dateOnly = new Intl.DateTimeFormat(environment.locale, { dateStyle: 'medium' });

export const formatMoney = (value) => money.format(Number(value || 0));
export const formatDateTime = (value) => value ? dateTime.format(value instanceof Date ? value : new Date(value)) : '-';
export const formatDate = (value) => value ? dateOnly.format(value instanceof Date ? value : new Date(value)) : '-';
export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0,2).map(s => s[0]).join('').toUpperCase() || 'GC';
export const titleCase = (value = '') => value.replace(/[-_]/g,' ').replace(/\b\w/g, m => m.toUpperCase());
export const escapeHtml = (value = '') => String(value)
  .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#039;');
export const dateKey = (value) => {
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0,10);
};
