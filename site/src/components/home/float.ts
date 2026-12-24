import { corner, mix, moveWindow } from '@/components/brand/moving-window';
import { onScroll, progress, still } from '@/lib/scroll';

const pip = document.querySelector<HTMLElement>('[data-window]');
const dot = pip?.parentElement;
const perch = document.querySelector<HTMLElement>('[data-perch]');
const demo = document.querySelector<HTMLElement>('[data-demo]');
const seat = document.querySelector<HTMLElement>('[data-seat]');

if (pip && dot && perch && demo && seat) {
  let early = Number.POSITIVE_INFINITY;
  let perched = 1;

  const draw = () => {
    const home = dot.getBoundingClientRect();
    const stage = demo.getBoundingClientRect();
    const leave = innerHeight * 0.44;
    if (scrollY < leave) early = Number.POSITIVE_INFINITY;

    const land = Math.max(leave + 1, Math.min(early, stage.top + scrollY - innerHeight * 0.45));
    const exit = stage.bottom + scrollY - innerHeight * 0.6;
    const out = progress(exit, exit + innerHeight * 0.5);
    const inDemo = scrollY >= land && out === 0;
    const poppedOut = 'out' in demo.dataset;
    const unseen = demo.dataset.tab === 'other' && !poppedOut;

    demo.toggleAttribute('data-empty', !inDemo);
    pip.toggleAttribute('data-out', poppedOut);
    pip.hidden = inDemo;
    pip.style.opacity = unseen && out > 0 ? String(out) : '1';

    const sitting = progress(0, innerHeight * 0.4);
    if (sitting === 1 && perched < 1 && scrollY < land && !still.matches) {
      pip.firstElementChild?.animate(
        { scale: ['1 1', '1.06 0.9', '0.98 1.03', '1 1'], transformOrigin: 'bottom' },
        { duration: 320, easing: 'ease-out' },
      );
    }
    perched = sitting;

    const lifted = out > 0;
    const seated = seat.getBoundingClientRect();
    const box = lifted
      ? mix(seated, corner(), out)
      : mix(mix(home, perch.getBoundingClientRect(), sitting), seated, progress(leave, land));

    // Popped out in the demo, it already has its full shadow when it leaves.
    moveWindow(pip, home, box, lifted, lifted && poppedOut ? 1 : out);
  };

  onScroll(draw);
  demo.addEventListener('click', () => {
    early = Math.min(early, scrollY);
    draw();
  });
}
