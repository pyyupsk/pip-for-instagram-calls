import { between, corner, lenis, mix, still } from '@/motion';

const dot = document.querySelector<HTMLElement>('[data-dot]');
const perch = document.querySelector<HTMLElement>('[data-perch]');
const demo = document.querySelector<HTMLElement>('[data-demo]');
const seat = document.querySelector<HTMLElement>('[data-seat]');
const pip = document.querySelector<HTMLElement>('[data-window]');

if (dot && perch && demo && seat && pip) {
  let early = Number.POSITIVE_INFINITY;
  let perched = 1;

  // The window travels with the scroll: the "i", the button, the demo's call, the corner.
  const draw = () => {
    const home = dot.getBoundingClientRect();
    const stage = demo.getBoundingClientRect();
    const leave = innerHeight * 0.44;
    if (scrollY < leave) early = Number.POSITIVE_INFINITY;

    const land = Math.max(leave + 1, Math.min(early, stage.top + scrollY - innerHeight * 0.45));
    const exit = stage.bottom + scrollY - innerHeight * 0.6;
    const out = between(exit, exit + innerHeight * 0.5);
    const inDemo = scrollY >= land && out === 0;
    const unseen = demo.dataset.tab === 'other' && !('out' in demo.dataset);

    demo.toggleAttribute('data-empty', !inDemo);
    pip.hidden = inDemo;
    pip.style.width = `${home.width}px`;
    pip.style.opacity = unseen && out > 0 ? String(out) : '1';

    // It gives a little when it sits down on the button, and only on the way down.
    const sitting = between(0, innerHeight * 0.4);
    if (sitting === 1 && perched < 1 && scrollY < land && !still.matches) {
      pip.firstElementChild?.animate(
        { scale: ['1 1', '1.06 0.9', '0.98 1.03', '1 1'], transformOrigin: 'bottom' },
        { duration: 320, easing: 'ease-out' },
      );
    }
    perched = sitting;

    // Up to the demo it moves inside the page, so it never trails behind the text. After that it is fixed.
    const fixed = out > 0;
    const seated = seat.getBoundingClientRect();
    const box = fixed
      ? mix(seated, corner(), out)
      : mix(mix(home, perch.getBoundingClientRect(), sitting), seated, between(leave, land));
    const origin = fixed ? { left: 0, top: 0 } : home;

    pip.style.position = fixed ? 'fixed' : 'absolute';
    pip.style.transform = `translate(${box.left - origin.left}px, ${box.top - origin.top}px) scale(${box.width / home.width})`;
    // Popped out in the demo, it already has its full shadow when it leaves.
    pip.style.setProperty('--lift', String(fixed && 'out' in demo.dataset ? 1 : out));
    pip.style.setProperty('--zoom', String(box.width / home.width));
    pip.toggleAttribute('data-out', 'out' in demo.dataset);
  };

  lenis?.on('scroll', draw);
  addEventListener('scroll', draw, { passive: true });
  new ResizeObserver(draw).observe(document.documentElement);
  demo.addEventListener('click', () => {
    early = Math.min(early, scrollY);
    draw();
  });
  draw();
}
