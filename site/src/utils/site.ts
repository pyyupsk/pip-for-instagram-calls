export const SITE_NAME = 'PiP for Instagram Calls';
export const SITE_HOST = 'pip.fasu.dev';
export const CONTACT_EMAIL = 'contact@fasu.dev';

export const STORE_URL =
  'https://chromewebstore.google.com/detail/ppcpjpglgfphilkaaeklgibdjijllijk';

// The store counts its page views by these labels.
export const installUrl = (campaign: 'home' | 'goodbye') =>
  `${STORE_URL}?utm_source=${SITE_HOST}&utm_medium=website&utm_campaign=${campaign}`;

export const SOURCE_URL = 'https://github.com/pyyupsk/pip-for-instagram-calls';
// Installed extensions open this one and the language pages, so these names must keep working.
export const CHANGELOG_URL = '/changelog/';
export const PRIVACY_URL = '/privacy/';
export const ANSWER_URL = '/goodbye/send/';

// Besides the home page, these exist at /<language>/<page>/.
export const LANGUAGE_PAGES = ['welcome', 'goodbye'];
