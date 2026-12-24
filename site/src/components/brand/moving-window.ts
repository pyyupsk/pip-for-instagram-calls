type Box = Readonly<{ left: number; top: number; width: number }>;

const RATIO = 124 / 168;

const narrow = matchMedia('(width < 40rem)');

export function mix(a: Box, b: Box, p: number): Box {
  return {
    left: a.left + (b.left - a.left) * p,
    top: a.top + (b.top - a.top) * p,
    width: a.width + (b.width - a.width) * p,
  };
}

export function corner(): Box {
  const width = narrow.matches ? 120 : 208;
  const gap = narrow.matches ? 14 : 28;

  return {
    left: document.dir === 'rtl' ? gap : document.documentElement.clientWidth - width - gap,
    top: innerHeight - width * RATIO - gap,
    width,
  };
}

// Until it is lifted it moves inside the page, so it never trails behind the text.
export function moveWindow(pip: HTMLElement, home: Box, box: Box, lifted: boolean, shadow: number) {
  const origin = lifted ? { left: 0, top: 0 } : home;
  const zoom = box.width / home.width;

  pip.style.position = lifted ? 'fixed' : 'absolute';
  pip.style.width = `${home.width}px`;
  pip.style.transform = `translate(${box.left - origin.left}px, ${box.top - origin.top}px) scale(${zoom})`;
  pip.style.setProperty('--lift', String(shadow));
  pip.style.setProperty('--zoom', String(zoom));
}
