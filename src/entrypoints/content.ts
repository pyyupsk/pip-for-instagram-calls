import { PIP_BUTTON_ID, createPipButton } from '@/components/pip-button/pip-button';
import { createPip, type PipFailure } from '@/lib/pip';
import { pickVideo } from '@/utils/pick-video';
import { findToolbarByIcon, findToolbarSlot } from '@/utils/toolbar-slot';

const NOTICE_TIME = 6000;

type Messages = Readonly<
  Record<PipFailure, string> & { enter: string; exit: string; unsupported: string }
>;

function readMessages(): Messages {
  return {
    enter: browser.i18n.getMessage('enter'),
    exit: browser.i18n.getMessage('exit'),
    'no-video': browser.i18n.getMessage('noVideo'),
    denied: browser.i18n.getMessage('denied'),
    failed: browser.i18n.getMessage('failed'),
    unsupported: browser.i18n.getMessage('unsupported'),
  };
}

function startSession(messages: Messages) {
  const ui = createPipButton(messages);
  const pip = createPip({
    document,
    select: () => pickVideo(document.querySelectorAll('video')),
    onChange: (active) => ui.setActive(active),
  });

  const supported =
    document.pictureInPictureEnabled &&
    typeof HTMLVideoElement.prototype.requestPictureInPicture === 'function';

  function place() {
    const controls = document.querySelectorAll('button,[role="button"]');
    const target = findToolbarSlot(controls) ?? findToolbarByIcon(controls);
    if (!target || target.toolbar === document.body) {
      ui.hideTooltip();
      ui.host.style.display = 'none';
      if (!ui.host.isConnected) document.body.append(ui.host);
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
    ui.host.style.display = 'inline-block';
  }

  let noticeTimer: ReturnType<typeof setTimeout> | undefined;

  async function onToggle() {
    clearTimeout(noticeTimer);
    ui.hideTooltip();
    ui.showNotice('');
    ui.setDisabled(true);
    const result = await pip.toggle();
    ui.setDisabled(false);
    if (result.ok) return;

    ui.showNotice(messages[result.error]);
    noticeTimer = setTimeout(() => ui.showNotice(''), NOTICE_TIME);
  }

  if (supported) {
    ui.button.addEventListener('click', onToggle);
  } else {
    ui.setDisabled(true);
    ui.showNotice(messages.unsupported);
  }

  document.body.append(ui.host);
  place();

  return {
    place,
    dispose() {
      clearTimeout(noticeTimer);
      ui.button.removeEventListener('click', onToggle);
      pip.dispose();
      ui.dispose();
    },
  };
}

export default defineContentScript({
  matches: ['https://www.instagram.com/*'],
  main() {
    // The background script injects again on install and update. The id check catches 1.0.0 copies.
    const root = document.documentElement;
    if (root.dataset.instagramPip || document.getElementById(PIP_BUTTON_ID)) return;
    root.dataset.instagramPip = 'on';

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

    // Instagram navigates client-side, so a page load is not the only way into a call.
    function schedule() {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        sync();
      });
    }

    function onPageHide() {
      session?.dispose();
      session = null;
    }

    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    addEventListener('popstate', schedule);
    addEventListener('pagehide', onPageHide);
    // The Back button can bring this page back as it was, without running the script again.
    addEventListener('pageshow', schedule);

    sync();
  },
});
