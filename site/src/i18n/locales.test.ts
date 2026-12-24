import { expect, test } from 'bun:test';

import { pickLocale } from './locales';

test.each([
  ['th-TH,th;q=0.9,en;q=0.8', 'th'],
  ['en-US,en;q=0.9,th;q=0.8', 'en'],
  ['en;q=0.5, th;q=0.9', 'th'],
  ['xx,th;q=0.4', 'th'],
  ['th;q=0,en', 'en'],
  ['xx-YY', 'en'],
  ['*', 'en'],
  ['', 'en'],
  [null, 'en'],
])('%p opens %s', (header, expected) => {
  expect(pickLocale(header)).toBe(expected);
});
