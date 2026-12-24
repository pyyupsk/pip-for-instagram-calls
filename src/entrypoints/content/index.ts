import { createPipButton } from '@/components/call/pip-button';
import { createPip } from '@/lib/pip';
import { pickVideo } from '@/utils/pick-video';
import { findToolbar } from '@/utils/toolbar-slot';

const NOTICE_TIME = 6000;

function readMessages() {
  return {
    enter: browser.i18n.getMessage('enter'),
    exit: browser.i18n.getMessage('exit'),
    noVideo: browser.i18n.getMessage('noVideo'),
    denied: browser.i18n.getMessage('denied'),
    failed: browser.i18n.getMessage('failed'),
    unsupported: browser.i18n.getMessage('unsupported'),
  };
}

function startSession(messages: ReturnType<typeof readMessages>) {
  const ui = createPipButton(messages);
  const pip = createPip({
    select: () => pickVideo(document.querySelectorAll('video')),
    onChange: ui.setActive,
  });

  function place() {
    const target = findToolbar();
    if (!target || target.toolbar === document.body) {
      ui.hideTooltip();
      ui.host.remove();
      return;
    }

    if (ui.host.nextSibling !== target.slot) {
      ui.hideTooltip();
      target.toolbar.insertBefore(ui.host, target.slot);
    }
    ui.host.style.setProperty(
      '--pip-background',
      getComputedStyle(target.settings).backgroundColor,
    );
  }

  async function handleToggle() {
    ui.hideTooltip();
    ui.showNotice('');

    const result = await pip.toggle();
    if (!result.ok) ui.showNotice(messages[result.error], NOTICE_TIME);
  }

  const supported =
    document.pictureInPictureEnabled &&
    typeof HTMLVideoElement.prototype.requestPictureInPicture === 'function';

  if (supported) {
    ui.button.addEventListener('click', handleToggle);
  } else {
    ui.button.disabled = true;
    ui.showNotice(messages.unsupported);
  }

  place();

  return {
    place,
    dispose() {
      pip.dispose();
      ui.dispose();
    },
  };
}

export default defineContentScript({
  matches: ['https://www.instagram.com/*'],
  main() {
    // The background script can inject a second copy into the same page.
    const { dataset } = document.documentElement;
    if (dataset.instagramPip) return;
    dataset.instagramPip = 'on';

    // Open tabs lose browser.i18n when the extension updates, so read the text up front.
    const messages = readMessages();
    let session: ReturnType<typeof startSession> | null = null;
    let scheduled = false;

    function sync() {
      if (location.pathname.startsWith('/call/')) {
        if (session) session.place();
        else session = startSession(messages);
      } else if (session) {
        session.dispose();
        session = null;
      }
    }

    // Instagram navigates client-side, so a page load is not the only way into a call. Nothing stops
    // this on pagehide: the Back button can restore the page without running the script again.
    function schedule() {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        sync();
      });
    }

    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    addEventListener('popstate', schedule);

    sync();
  },
});
