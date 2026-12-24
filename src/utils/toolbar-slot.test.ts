import { describe, expect, test } from 'bun:test';

import { findToolbarByIcon, findToolbarSlot } from './toolbar-slot';

type Fake = {
  label?: string;
  button?: boolean;
  icon?: string;
  parentElement: Fake | null;
  children: Fake[];
  append: (...children: Fake[]) => void;
  getAttribute: (name: string) => string | null;
  contains: (child: Fake | undefined) => boolean;
  querySelector: (selector: string) => Fake | null;
  querySelectorAll: (selector: string) => Fake[];
};

function node(label?: string): Fake {
  const self: Fake = {
    label,
    parentElement: null,
    children: [],
    append(...children) {
      for (const child of children) {
        child.parentElement = self;
        self.children.push(child);
      }
    },
    getAttribute: (name) => (name === 'aria-label' ? (self.label ?? null) : null),
    contains(child) {
      for (let current: Fake | null | undefined = child; current; current = current.parentElement) {
        if (current === self) return true;
      }
      return false;
    },
    querySelector: (selector) => (self.icon && selector.includes(self.icon) ? node() : null),
    querySelectorAll(selector) {
      if (selector !== 'button,[role="button"]') throw new Error(`unexpected ${selector}`);
      const found: Fake[] = [];
      const walk = (element: Fake) => {
        for (const child of element.children) {
          if (child.button) found.push(child);
          walk(child);
        }
      };
      walk(self);
      return found;
    },
  };
  return self;
}

const CONTROLS = 'button,[role="button"]';

function button(label?: string): Fake {
  const element = node(label);
  element.button = true;
  return element;
}

function icon(path: string): Fake {
  const element = button('แปลแล้ว');
  element.icon = path;
  return element;
}

const GEAR = 'M19.842 7.526';
const ENTER_FULLSCREEN = 'M20.928 10.121';
const EXIT_FULLSCREEN = 'M27.069 13.875';

function translatedCall(fullscreen: Fake) {
  const page = node();
  const top = node();
  const settingsSlot = node();
  const bottom = node();
  const settings = icon(GEAR);
  settingsSlot.append(settings);
  top.append(settingsSlot, fullscreen);
  bottom.append(button('a'), button('b'), button('c'), button('d'));
  page.append(top, bottom);

  return {
    controls: page.querySelectorAll(CONTROLS) as unknown as Element[],
    top,
    settingsSlot,
    settings,
  };
}

describe('findToolbarSlot', () => {
  test('returns the toolbar that holds both labelled controls', () => {
    const toolbar = node();
    const settingsSlot = node();
    const settings = node('Settings');
    const fullscreen = node('Enter full screen');
    settingsSlot.append(settings);
    toolbar.append(settingsSlot, fullscreen);

    const slot = findToolbarSlot([settings, fullscreen] as unknown as Element[]);
    expect(slot?.toolbar).toBe(toolbar as unknown as Element);
    expect(slot?.slot).toBe(settingsSlot as unknown as Element);
  });

  test('accepts the exit full screen label', () => {
    const toolbar = node();
    const settings = node('Settings');
    const fullscreen = node('Exit full screen');
    toolbar.append(settings, fullscreen);

    const slot = findToolbarSlot([settings, fullscreen] as unknown as Element[]);
    expect(slot?.slot).toBe(settings as unknown as Element);
  });

  test('returns null when the full screen control is missing', () => {
    expect(findToolbarSlot([node('Settings')] as unknown as Element[])).toBeNull();
  });

  test('returns null when the settings control is missing', () => {
    expect(findToolbarSlot([node('Enter full screen')] as unknown as Element[])).toBeNull();
  });
});

describe('findToolbarByIcon', () => {
  test('finds the top row of a translated call', () => {
    const { controls, top, settingsSlot, settings } = translatedCall(icon(ENTER_FULLSCREEN));

    const found = findToolbarByIcon(controls);

    expect(found?.toolbar).toBe(top as unknown as Element);
    expect(found?.slot).toBe(settingsSlot as unknown as Element);
    expect(found?.settings).toBe(settings as unknown as Element);
  });

  test('keeps the row while the call is full screen', () => {
    const { controls, top } = translatedCall(icon(EXIT_FULLSCREEN));

    expect(findToolbarByIcon(controls)?.toolbar).toBe(top as unknown as Element);
  });

  test('skips the lobby, which has settings but no full screen control', () => {
    const lobby = node();
    lobby.append(button('a'), button('b'), button('c'), icon(GEAR));

    const controls = lobby.querySelectorAll(CONTROLS) as unknown as Element[];

    expect(findToolbarByIcon(controls)).toBeNull();
  });

  test('returns null without the settings icon', () => {
    expect(findToolbarByIcon([icon(ENTER_FULLSCREEN)] as unknown as Element[])).toBeNull();
  });
});
