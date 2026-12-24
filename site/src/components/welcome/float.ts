import { between, corner, lenis, mix } from '@/motion';

const place = document.querySelector<HTMLElement>('[data-place]');
const pip = document.querySelector<HTMLElement>('[data-window]');

if (place && pip) {
  // The window leaves for the corner as you read on, the way a call does.
  const draw = () => {
    const home = place.getBoundingClientRect();
    const out = between(0, innerHeight * 0.6);
    const box = mix(home, corner(), out);
    const fixed = out > 0;

    pip.style.position = fixed ? 'fixed' : 'absolute';
    pip.style.width = `${home.width}px`;
    pip.style.transform = fixed
      ? `translate(${box.left}px, ${box.top}px) scale(${box.width / home.width})`
      : 'none';
    pip.style.setProperty('--lift', String(out));
    pip.style.setProperty('--zoom', String(box.width / home.width));
  };

  lenis?.on('scroll', draw);
  addEventListener('scroll', draw, { passive: true });
  new ResizeObserver(draw).observe(document.documentElement);
  draw();
}
