export {};

const demo = document.querySelector<HTMLElement>('[data-demo]');
const say = document.querySelector<HTMLElement>('[data-say]');
const pop = document.querySelector<HTMLElement>('[data-pop]');

if (demo && say && pop) {
  const tabs = demo.querySelectorAll<HTMLElement>('[data-show]');

  const show = (tab: 'call' | 'other') => {
    const out = 'out' in demo.dataset;

    demo.dataset.tab = tab;
    for (const button of tabs) button.ariaPressed = String(button.dataset.show === tab);
    say.textContent = say.dataset[out ? (`${tab}Out` as const) : tab] ?? '';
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
