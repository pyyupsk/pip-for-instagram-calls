import Lenis from 'lenis';

type Box = Readonly<{ left: number; top: number; width: number }>;

const RATIO = 124 / 168;

const narrow = matchMedia('(width < 40rem)');
export const still = matchMedia('(prefers-reduced-motion: reduce)');

// Eases the mouse wheel only. Touch keeps the phone's own scrolling.
export const lenis = still.matches ? null : new Lenis({ autoRaf: true, lerp: 0.12 });

export function between(from: number, to: number): number {
  const t = Math.min(1, Math.max(0, (scrollY - from) / (to - from)));
  if (still.matches) return Math.round(t);

  return (1 - Math.cos(Math.PI * t)) / 2;
}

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
