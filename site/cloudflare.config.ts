import { bindings, defineConfig, triggers } from 'cf/config';

// Import nothing from src here: the dev server refuses to serve any file that this one imports.
export default defineConfig({
  worker: {
    name: 'pip-site',
    compatibilityDate: '2026-12-24',
    entrypoint: './src/worker.ts',
    domains: ['pip.fasu.dev'],
    triggers: [triggers.scheduled({ schedule: '0 3 * * *' })],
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
