import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'pip-site',
    compatibilityDate: '2026-12-24',
    domains: ['pip.fasu.dev'],
    assets: {
      notFoundHandling: '404-page',
      // Without this, a browser gets a 404 or 405 from the static files at these addresses.
      runWorkerFirst: ['/', '/welcome', '/welcome/', '/goodbye', '/goodbye/', '/goodbye/send/'],
    },
    env: {
      DB: bindings.d1({ name: 'pip-site', id: 'b58562ca-926c-489d-a599-5711d1b423f5' }),
      // One limit for everybody, so no visitor has to be told apart by IP address.
      ANSWERS: bindings.rateLimit({ namespace: '1', simple: { limit: 30, period: 60 } }),
    },
  },
});
