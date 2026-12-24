import { corner, mix, moveWindow } from '@/components/brand/moving-window';
import { onScroll, progress } from '@/lib/scroll';

const pip = document.querySelector<HTMLElement>('[data-window]');
const place = pip?.parentElement;

if (pip && place) {
  onScroll(() => {
    const home = place.getBoundingClientRect();
    const out = progress(0, innerHeight * 0.6);

    moveWindow(pip, home, mix(home, corner(), out), out > 0, out);
  });
}
