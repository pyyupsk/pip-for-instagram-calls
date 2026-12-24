import ar from './messages/ar';
import en, { type Messages } from './messages/en';
import fa from './messages/fa';
import he from './messages/he';
import th from './messages/th';

const MESSAGES: Record<string, Messages> = { ar, en, fa, he, th };

export const LOCALES = Object.keys(MESSAGES);
export const FALLBACK = 'en';
export const RIGHT_TO_LEFT = ['ar', 'fa', 'he'];

export function textFor(locale = FALLBACK): Messages {
  return MESSAGES[locale] ?? en;
}

// Reads an Accept-Language header such as "th-TH,th;q=0.9,en;q=0.8".
export function pickLocale(header: string | null): string {
  const wanted = (header ?? '')
    .toLowerCase()
    .split(',')
    .map((part) => {
      const [tag = '', quality = 'q=1'] = part.split(';').map((piece) => piece.trim());
      return { tag, quality: Number(quality.replace('q=', '')) };
    })
    .filter(({ quality }) => quality > 0)
    .toSorted((a, b) => b.quality - a.quality);

  for (const { tag } of wanted) {
    const match = [tag, tag.split('-')[0]].find((code) => code && LOCALES.includes(code));
    if (match) return match;
  }

  return FALLBACK;
}
