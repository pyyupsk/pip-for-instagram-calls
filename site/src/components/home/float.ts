export {};

const dot = document.querySelector<HTMLElement>('[data-dot]');
const pip = document.querySelector<HTMLElement>('[data-window]');
const demo = document.querySelector<HTMLElement>('[data-demo]');
const seat = document.querySelector<HTMLElement>('[data-seat]');

function ease(t: number): number {
  return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
}

if (dot && pip && demo && seat && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let used = false;

  // The window leaves the "i" as the reader scrolls and lands in the demo's call.
  const draw = () => {
    const from = dot.getBoundingClientRect();
    const to = seat.getBoundingClientRect();
    const trip = demo.getBoundingClientRect().top + scrollY - innerHeight * 0.45;
    const p = used ? 1 : ease(Math.min(1, Math.max(0, scrollY / trip)));
    const scale = 1 + (to.width / from.width - 1) * p;

    pip.style.transform = `translate(${(to.left - from.left) * p}px, ${(to.top - from.top) * p}px) scale(${scale})`;
    pip.hidden = p === 1;
    demo.toggleAttribute('data-empty', p < 1);
  };

  addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
  new ResizeObserver(draw).observe(document.documentElement);
  demo.addEventListener(
    'click',
    () => {
      used = true;
      draw();
    },
    { once: true },
  );
  draw();
}
