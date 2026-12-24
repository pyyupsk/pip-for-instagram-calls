import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { FALLBACK, LOCALES } from '@/i18n/locales';
import { readAnswer, saveAnswer } from '@/lib/answers';

export const prerender = false;

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const answer = readAnswer(form);
  if ('error' in answer) return new Response(answer.error, { status: 400 });

  const { success } = await env.ANSWERS.limit({ key: 'goodbye' });
  if (!success)
    return new Response('Too many answers now. Try again in a minute.', { status: 429 });

  await saveAnswer(env.DB, answer);

  const lang = LOCALES.find((locale) => locale === form.get('lang')) ?? FALLBACK;

  return redirect(`/${lang}/goodbye/thanks/`, 303);
};
