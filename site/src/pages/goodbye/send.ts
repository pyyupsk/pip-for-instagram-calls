import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { DETAIL_LENGTH, REASONS } from '@/goodbye';
import { FALLBACK, LOCALES } from '@/i18n/locales';

export const prerender = false;

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const reason = form.get('reason');
  const text = form.get('detail') ?? '';
  // A field can also hold a file.
  if (
    typeof reason !== 'string' ||
    typeof text !== 'string' ||
    !(REASONS as readonly string[]).includes(reason)
  ) {
    return new Response('Go back and pick a reason.', { status: 400 });
  }

  // A form sends each new line as two characters, but the text box counts it as one.
  const detail = text.replaceAll('\r\n', '\n').trim();
  if (detail.length > DETAIL_LENGTH) {
    return new Response('Go back and write a shorter text.', { status: 400 });
  }

  const { success } = await env.ANSWERS.limit({ key: 'goodbye' });
  if (!success)
    return new Response('Too many answers now. Try again in a minute.', { status: 429 });

  await env.DB.prepare('INSERT INTO goodbyes (reason, detail) VALUES (?, ?)')
    .bind(reason, detail)
    .run();

  const lang = LOCALES.find((locale) => locale === form.get('lang')) ?? FALLBACK;

  return redirect(`/${lang}/goodbye/thanks/`, 303);
};
