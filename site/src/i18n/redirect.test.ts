import { expect, test } from 'bun:test';

import { languageRedirect } from './redirect';

function open(path: string, headers: Record<string, string> = { 'accept-language': 'th' }) {
  const response = languageRedirect(new Request(`https://pip.fasu.dev${path}`, { headers }));

  return response?.headers.get('location');
}

test.each([
  ['/', '/th/'],
  ['/welcome', '/th/welcome/'],
  ['/welcome/', '/th/welcome/'],
  ['/goodbye/?x=1', '/th/goodbye/?x=1'],
])('%s opens %s', (path, expected) => {
  expect(open(path)).toBe(expected);
});

test.each(['/th/', '/privacy/', '/nope/', '//evil.example/', '/goodbye/send/'])(
  'leaves %s alone',
  (path) => {
    expect(open(path)).toBeUndefined();
  },
);

test('puts the picked language before the language of the browser', () => {
  expect(open('/', { 'accept-language': 'en', cookie: 'a=1; lang=th' })).toBe('/th/');
});

test('ignores a cookie with an unknown language', () => {
  expect(open('/', { 'accept-language': 'th', cookie: 'lang=//evil.example' })).toBe('/th/');
});
