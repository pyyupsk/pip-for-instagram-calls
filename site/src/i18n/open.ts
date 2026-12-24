import type { APIRoute } from 'astro';
import { LOCALES, pickLocale } from './locales';

// An address without a language opens the one picked in the menu, or the one the browser asks for.
export const openInBrowserLanguage: APIRoute = ({ cookies, request, url }) => {
  const picked = cookies.get('lang')?.value;
  const locale =
    LOCALES.find((code) => code === picked) ?? pickLocale(request.headers.get('accept-language'));
  const path = url.pathname.replace(/\/?$/, '/');

  return new Response(null, {
    status: 302,
    headers: {
      location: `/${locale}${path}${url.search}`,
      vary: 'accept-language, cookie',
      'cache-control': 'no-store',
    },
  });
};
