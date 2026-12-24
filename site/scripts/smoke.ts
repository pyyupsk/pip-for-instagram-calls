import { ANSWER_URL, CHANGELOG_URL, LANGUAGE_PAGES, PRIVACY_URL } from '@/utils/site';

// Opens a running site the way a browser does. A live site gets no answer that it would store.
const live = process.argv[2];
const base = live ?? 'http://localhost:4399';
const failures: string[] = [];

function open(path: string, init: RequestInit = {}) {
  const headers = { 'accept-language': 'th', origin: base, 'sec-fetch-mode': 'navigate' };

  return fetch(new URL(path, base), { redirect: 'manual', ...init, headers });
}

async function expectStatus(path: string, status: number, location?: string, init?: RequestInit) {
  const response = await open(path, init);
  const target = response.headers.get('location')?.replace(base, '');
  const name = `${init?.method ?? 'GET'} ${path}`;

  if (response.status !== status) failures.push(`${name}: ${response.status}, not ${status}`);
  if (location && target !== location) failures.push(`${name}: goes to ${target}, not ${location}`);

  return response.text();
}

function answer(fields: Record<string, string>): RequestInit {
  return { method: 'POST', body: new URLSearchParams(fields) };
}

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await fetch(base).catch(() => null)) return;
    await Bun.sleep(500);
  }
  throw new Error(`${base} does not answer`);
}

const server = live ? null : Bun.spawn(['bun', 'run', 'preview', '--port', '4399']);

try {
  await waitForServer();

  await expectStatus('/', 302, '/th/');
  for (const page of LANGUAGE_PAGES) await expectStatus(`/${page}/`, 302, `/th/${page}/`);
  await expectStatus('/nope/', 404);

  const sitemap = await expectStatus('/sitemap-0.xml', 200);
  const pages = [...sitemap.matchAll(/<loc>([^<]+)/g)].map(([, url = '']) => new URL(url).pathname);
  if (!pages.includes('/en/')) failures.push('the sitemap has no pages');

  const files = new Set<string>();
  const hidden = LANGUAGE_PAGES.map((page) => `/en/${page}/`);
  for (const path of [...pages, ...hidden, CHANGELOG_URL, PRIVACY_URL]) {
    const html = await expectStatus(path, 200);
    if (!html.includes('</html>')) failures.push(`${path}: is not a whole page`);
    // Cloudflare can add this by itself, and the privacy policy says that there is none.
    if (html.includes('cloudflareinsights')) failures.push(`${path}: has analytics`);
    for (const [, file = ''] of html.matchAll(/(?:src|href)="(\/[^"]+\.\w+)"/g)) files.add(file);
  }
  if (files.size === 0) failures.push('the pages load no files');
  for (const file of ['/og.png', '/robots.txt', ...files]) await expectStatus(file, 200);

  await expectStatus(ANSWER_URL, 400, undefined, answer({ reason: 'smoke test' }));
  if (!live) {
    await expectStatus(
      ANSWER_URL,
      303,
      '/th/goodbye/thanks/',
      answer({ reason: 'other', lang: 'th' }),
    );
  }

  process.stdout.write(`${base}: ${pages.length} pages and ${files.size} files checked\n`);
} finally {
  server?.kill();
}

if (failures.length > 0) throw new Error(`the site is broken:\n${failures.join('\n')}`);
