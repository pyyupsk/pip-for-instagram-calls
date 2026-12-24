import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'pip-site',
    compatibilityDate: '2026-12-24',
    domains: ['pip.fasu.dev'],
    assets: { notFoundHandling: '404-page' },
  },
});
