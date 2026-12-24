import en, { type Messages } from './messages/en';
import th from './messages/th';

const MESSAGES: Record<string, Messages> = { en, th };

export const LOCALES = Object.keys(MESSAGES);
export const FALLBACK = 'en';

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
