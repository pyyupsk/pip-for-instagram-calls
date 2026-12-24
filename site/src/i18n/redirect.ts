import { LANGUAGE_PAGES } from '@/utils/site';
import { LOCALES, pickLocale } from './locales';

// An address without a language opens the one picked in the menu, or the one the browser asks for.
export function languageRedirect(request: Request): Response | undefined {
  const { pathname, search } = new URL(request.url);
  const page = pathname.replace(/^\/|\/$/g, '');
  if (page && !LANGUAGE_PAGES.includes(page)) return;

  const picked = /(?:^|; )lang=([^;]*)/.exec(request.headers.get('cookie') ?? '')?.[1];
  const locale =
    LOCALES.find((code) => code === picked) ?? pickLocale(request.headers.get('accept-language'));
  const path = page ? `${page}/` : '';

  return new Response(null, {
    status: 302,
    headers: {
      location: `/${locale}/${path}${search}`,
      vary: 'accept-language, cookie',
      'cache-control': 'no-store',
    },
  });
}
