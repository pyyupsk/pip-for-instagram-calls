import { handle } from '@astrojs/cloudflare/handler';

export default {
  fetch: handle,

  // The privacy policy promises that answers are deleted after one year.
  async scheduled(_controller, env) {
    await env.DB.prepare("DELETE FROM goodbyes WHERE answered_on < date('now', '-1 year')").run();
  },
} satisfies ExportedHandler<Env>;
