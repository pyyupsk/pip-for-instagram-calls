export {};

const demo = document.querySelector<HTMLElement>('[data-demo]');
const say = document.querySelector<HTMLElement>('[data-say]');
const pop = document.querySelector<HTMLElement>('[data-pop]');
const label = document.querySelector<HTMLElement>('[data-pop-label]');

const LINES = {
  call: 'Click “Pop out” in the call.',
  'call out': 'It is floating. Now open the other tab.',
  other: 'The call is still going, but you cannot see it. Go back and pop it out.',
  'other out': 'You switched tabs, and they are still there.',
};

if (demo && say && pop && label) {
  const tabs = demo.querySelectorAll<HTMLElement>('[data-show]');

  const show = (tab: 'call' | 'other') => {
    const out = 'out' in demo.dataset;

    demo.dataset.tab = tab;
    for (const button of tabs) button.ariaPressed = String(button.dataset.show === tab);
    label.textContent = out ? 'Put back' : 'Pop out';
    say.textContent = LINES[out ? (`${tab} out` as const) : tab];
  };

  for (const button of tabs) {
    button.addEventListener('click', () =>
      show(button.dataset.show === 'other' ? 'other' : 'call'),
    );
  }

  pop.addEventListener('click', () => {
    demo.toggleAttribute('data-out');
    show('call');
  });
}
