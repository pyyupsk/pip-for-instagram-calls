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

async function welcome({ reason }: { reason: string }) {
  if (reason === 'install') await browser.tabs.create({ url: 'https://pip.fasu.dev/welcome/' });
}

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(injectIntoOpenCalls);
  browser.runtime.onInstalled.addListener(welcome);
  browser.runtime.onStartup.addListener(injectIntoOpenCalls);
});
