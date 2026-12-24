import type { Browser } from 'wxt/browser';

import { hasNewFeatures } from '@/utils/versions';

const SITE = 'https://pip.fasu.dev';

async function injectIntoOpenCalls() {
  const tabs = await browser.tabs.query({ url: 'https://www.instagram.com/*' });
  await Promise.all(
    tabs.map(async (tab) => {
      if (tab.id === undefined) return;
      await browser.scripting
        .executeScript({ target: { tabId: tab.id }, files: ['/content-scripts/content.js'] })
        .catch(() => {});
    }),
  );
}

async function openSite({ reason, previousVersion }: Browser.runtime.InstalledDetails) {
  await browser.runtime.setUninstallURL(`${SITE}/goodbye/`);
  if (reason === 'install') await browser.tabs.create({ url: `${SITE}/welcome/` });

  const { version } = browser.runtime.getManifest();
  if (reason === 'update' && previousVersion && hasNewFeatures(previousVersion, version)) {
    await browser.tabs.create({ url: `${SITE}/changelog/`, active: false });
  }
}

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(injectIntoOpenCalls);
  browser.runtime.onInstalled.addListener(openSite);
  browser.runtime.onStartup.addListener(injectIntoOpenCalls);
});
