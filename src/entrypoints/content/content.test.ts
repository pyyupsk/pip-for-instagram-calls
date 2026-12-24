import { beforeAll, expect, test } from 'bun:test';

const TOOLBAR =
  '<div id="toolbar"><button aria-label="Settings"></button><button aria-label="Enter full screen"></button></div>';

const button = () => document.querySelector('#instagram-pip');
const settle = () => Bun.sleep(40);

function go(path: string) {
  history.pushState({}, '', path);
  document.body.append(document.createElement('i'));

  return settle();
}

beforeAll(async () => {
  Object.assign(globalThis, {
    browser: { i18n: { getMessage: (key: string) => key } },
    defineContentScript: (script: unknown) => script,
  });
  location.href = 'https://www.instagram.com/';
  document.body.innerHTML = TOOLBAR;

  const { default: script } = await import('./index');
  script.main({} as never);
});

test('adds the button when a call starts without a page load, and removes it after', async () => {
  expect(button()).toBeNull();

  await go('/call/1');
  expect(button()?.nextElementSibling?.getAttribute('aria-label')).toBe('Settings');

  await go('/direct/inbox/');
  expect(button()).toBeNull();
});

test('works on after the Back button restores another page', async () => {
  await go('/direct/inbox/');
  dispatchEvent(new Event('pagehide'));
  dispatchEvent(new Event('pageshow'));

  await go('/call/3');

  expect(button()).not.toBeNull();
});

test('leaves with the toolbar and comes back with it', async () => {
  await go('/call/4');

  document.body.innerHTML = '';
  await settle();
  expect(button()).toBeNull();

  document.body.innerHTML = TOOLBAR;
  await settle();
  expect(button()?.nextElementSibling?.getAttribute('aria-label')).toBe('Settings');
});
