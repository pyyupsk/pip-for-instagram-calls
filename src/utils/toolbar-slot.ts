const FULLSCREEN = /^(Enter|Exit) full screen$/;
const CONTROLS = 'button,[role="button"]';
const SETTINGS_ICON = 'path[d^="M19.842 7.526A1.5 1.5 0 0 0 18.419 6.5h-"]';
const FULLSCREEN_ICONS = 'path[d^="M20.928 10.121a1 1 0 0 1"],path[d^="M27.069 13.875a1 1 0 0 1"]';

export type ToolbarSlot = Readonly<{ toolbar: Element; slot: Element; settings: Element }>;

export function findToolbarSlot(controls: Iterable<Element>): ToolbarSlot | null {
  let settings: Element | undefined;
  let fullscreen: Element | undefined;
  for (const control of controls) {
    const label = control.getAttribute('aria-label');
    if (label === 'Settings') settings ??= control;
    else if (label && FULLSCREEN.test(label)) fullscreen ??= control;
  }
  if (!settings || !fullscreen) return null;

  let slot: Element = settings;
  while (slot.parentElement && !slot.parentElement.contains(fullscreen)) slot = slot.parentElement;

  const toolbar = slot.parentElement;
  return toolbar ? { toolbar, slot, settings } : null;
}

// Instagram translates the labels but keeps the icons. The lobby has no full screen control.
export function findToolbarByIcon(controls: Iterable<Element>): ToolbarSlot | null {
  let settings: Element | undefined;
  let inCall = false;
  for (const control of controls) {
    if (control.querySelector(SETTINGS_ICON)) settings ??= control;
    else if (control.querySelector(FULLSCREEN_ICONS)) inCall = true;
  }
  if (!settings || !inCall) return null;

  let slot = settings;
  while (slot.parentElement && slot.parentElement.querySelectorAll(CONTROLS).length < 2) {
    slot = slot.parentElement;
  }

  const toolbar = slot.parentElement;

  return toolbar ? { toolbar, slot, settings } : null;
}
