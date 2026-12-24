import { expect, test } from 'bun:test';
import { ANSWER_URL, LANGUAGE_PAGES, SITE_HOST } from '@/utils/site';

import config from './cloudflare.config';

test('serves the same host and addresses as the site', async () => {
  const { worker } = config as { worker: Record<string, unknown> };
  const pages = LANGUAGE_PAGES.flatMap((page) => [`/${page}`, `/${page}/`]);

  expect(worker).toMatchObject({
    domains: [SITE_HOST],
    assets: { runWorkerFirst: ['/', ...pages, ANSWER_URL] },
  });
});
