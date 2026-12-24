const CONTROLS = 'button,[role="button"]';
// Instagram translates the labels but keeps the icons, so either one is enough.
const SETTINGS_LABEL = /^Settings$/;
const SETTINGS_ICON = 'path[d^="M19.842 7.526A1.5 1.5 0 0 0 18.419 6.5h-"]';
const FULLSCREEN_LABEL = /^(Enter|Exit) full screen$/;
const FULLSCREEN_ICON = 'path[d^="M20.928 10.121a1 1 0 0 1"],path[d^="M27.069 13.875a1 1 0 0 1"]';

function findControl(label: RegExp, icon: string): Element | null {
  const labelled = [...document.querySelectorAll(CONTROLS)].find((control) =>
    label.test(control.getAttribute('aria-label') ?? ''),
  );

  return labelled ?? document.querySelector(icon)?.closest(CONTROLS) ?? null;
}

export function findToolbar(): { toolbar: Element; slot: Element; settings: Element } | null {
  const settings = findControl(SETTINGS_LABEL, SETTINGS_ICON);
  // The lobby has no full screen control.
  const fullscreen = findControl(FULLSCREEN_LABEL, FULLSCREEN_ICON);
  if (!settings || !fullscreen) return null;

  let slot = settings;
  while (slot.parentElement && !slot.parentElement.contains(fullscreen)) slot = slot.parentElement;

  const toolbar = slot.parentElement;

  return toolbar ? { toolbar, slot, settings } : null;
}
