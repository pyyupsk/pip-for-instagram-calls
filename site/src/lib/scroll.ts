import Lenis from 'lenis';

export const still = matchMedia('(prefers-reduced-motion: reduce)');

// Eases the mouse wheel only. Touch keeps the phone's own scrolling.
export const lenis = still.matches ? null : new Lenis({ autoRaf: true, lerp: 0.12 });

export function progress(from: number, to: number): number {
  const t = Math.min(1, Math.max(0, (scrollY - from) / (to - from)));
  if (still.matches) return Math.round(t);

  return (1 - Math.cos(Math.PI * t)) / 2;
}

export function onScroll(draw: () => void) {
  lenis?.on('scroll', draw);
  addEventListener('scroll', draw, { passive: true });
  new ResizeObserver(draw).observe(document.documentElement);
  draw();
}
