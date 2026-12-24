import { expect, test } from 'bun:test';
import { readdirSync } from 'node:fs';

import { LOCALES, pickLocale } from './locales';
import en from './messages/en.json';

test.each([
  ['th-TH,th;q=0.9,en;q=0.8', 'th'],
  ['en-US,en;q=0.9,th;q=0.8', 'en'],
  ['en;q=0.5, th;q=0.9', 'th'],
  ['xx,th;q=0.4', 'th'],
  ['th;q=0,en', 'en'],
  ['zh-HK', 'zh-tw'],
  ['zh-SG', 'zh-cn'],
  ['es-MX', 'es-419'],
  ['es-ES', 'es'],
  ['nb-NO', 'no'],
  ['pt', 'pt-br'],
  ['pt-AO', 'pt-pt'],
  ['iw', 'he'],
  ['xx-YY', 'en'],
  ['not a tag, en_US, th;q=0.1', 'th'],
  ['*', 'en'],
  ['', 'en'],
  [null, 'en'],
])('%p opens %s', (header, expected) => {
  expect(pickLocale(header)).toBe(expected);
});

test('has the same languages as the extension', () => {
  const extension = readdirSync(`${import.meta.dir}/../../../public/_locales`);

  expect(LOCALES).toEqual(extension.map((name) => name.toLowerCase().replace('_', '-')).toSorted());
});

function shape(value: unknown): unknown {
  if (typeof value === 'string') return value.trim() === '' ? 'empty' : 'text';
  if (Array.isArray(value)) return value.map(shape);
  return Object.fromEntries(
    Object.entries(value as object).map(([key, item]) => [key, shape(item)]),
  );
}

test.each(LOCALES)('%s has every text', async (locale) => {
  const messages = await Bun.file(`${import.meta.dir}/messages/${locale}.json`).json();

  expect(shape(messages)).toEqual(shape(en));
  expect(messages.home.title.length).toBeLessThanOrEqual(60);
  expect(messages.home.description.length).toBeLessThanOrEqual(200);
  // Meta does not allow a changed form of its name, such as "Instagramu".
  expect(JSON.stringify(messages)).not.toMatch(/Instagram\p{Script=Latin}/u);
});
