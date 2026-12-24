import type { APIRoute } from 'astro';
import { pickLocale } from './locales';

// An address without a language sends each visitor to the language their browser asks for.
export const openInBrowserLanguage: APIRoute = ({ request, url }) => {
  const locale = pickLocale(request.headers.get('accept-language'));
  const path = url.pathname.replace(/\/?$/, '/');

  return new Response(null, {
    status: 302,
    headers: {
      location: `/${locale}${path}${url.search}`,
      vary: 'accept-language',
      'cache-control': 'no-store',
    },
  });
};
