import { expect, test } from 'bun:test';

import { findToolbar } from './toolbar-slot';

const icon = (path: string) =>
  `<button aria-label="แปลแล้ว"><svg><path d="${path}"/></svg></button>`;
const GEAR = icon('M19.842 7.526A1.5 1.5 0 0 0 18.419 6.5h-1');
const ENTER_FULLSCREEN = icon('M20.928 10.121a1 1 0 0 1 1 1');
const EXIT_FULLSCREEN = icon('M27.069 13.875a1 1 0 0 1 1 1');
const SETTINGS = '<button aria-label="Settings"></button>';
const OTHERS = '<button></button><button></button><button></button>';

const call = (settings: string, fullscreen: string) =>
  `<div><div id="toolbar"><div id="slot">${settings}</div>${fullscreen}</div><div>${OTHERS}</div></div>`;

test.each([
  ['English', call(SETTINGS, '<button aria-label="Enter full screen"></button>')],
  ['English in full screen', call(SETTINGS, '<button aria-label="Exit full screen"></button>')],
  ['translated', call(GEAR, ENTER_FULLSCREEN)],
  [
    'translated, with another button beside the settings',
    call(`${GEAR}<button></button>`, ENTER_FULLSCREEN),
  ],
  ['translated in full screen', call(GEAR, EXIT_FULLSCREEN)],
  ['inside a larger control', `<div role="button">${call(GEAR, ENTER_FULLSCREEN)}</div>`],
])('finds the place beside the settings: %s', (_name, html) => {
  document.body.innerHTML = html;

  const found = findToolbar();

  expect(found?.toolbar.id).toBe('toolbar');
  expect(found?.slot.id).toBe('slot');
  expect(found?.settings).toBe(document.querySelector('#slot button') as Element);
});

test.each([
  ['the English lobby, which has no full screen button', OTHERS + SETTINGS],
  ['the translated lobby, which has no full screen button', OTHERS + GEAR],
  ['a page without settings', OTHERS + ENTER_FULLSCREEN],
])('finds nothing in %s', (_name, html) => {
  document.body.innerHTML = `<div>${html}</div>`;

  expect(findToolbar()).toBeNull();
});
