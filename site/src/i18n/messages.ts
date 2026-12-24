import { FALLBACK } from './locales';
import en from './messages/en.json';

export type Messages = typeof en;

const FILES = import.meta.glob<Messages>('./messages/*.json', { eager: true, import: 'default' });

export function textFor(locale = FALLBACK): Messages {
  return FILES[`./messages/${locale}.json`] ?? en;
}
