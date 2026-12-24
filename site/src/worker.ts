import { handle } from '@astrojs/cloudflare/handler';
import { languageRedirect } from '@/i18n/redirect';
import { deleteOldAnswers } from '@/lib/answers';

export default {
  fetch: (request, env, context) => languageRedirect(request) ?? handle(request, env, context),

  async scheduled(_controller, env) {
    await deleteOldAnswers(env.DB);
  },
} satisfies ExportedHandler<Env>;
