import { match } from '@formatjs/intl-localematcher';

// The same languages as the extension, in public/_locales.
export const LOCALES =
  'ar bg bn cs da de el en es es-419 fa fi fil fr gu he hi hr hu id it ja kn ko ml mr ms nl no pl pt-br pt-pt ro ru sk sr sv ta te th tr uk vi zh-cn zh-tw'.split(
    ' ',
  );
export const FALLBACK = 'en';
export const RIGHT_TO_LEFT = ['ar', 'fa', 'he'];

function isLanguageTag(tag: string): boolean {
  try {
    return Intl.getCanonicalLocales(tag).length > 0;
  } catch {
    return false;
  }
}

export function pickLocale(header: string | null): string {
  const wanted = (header ?? '')
    .split(',')
    .map((part) => {
      const [tag = '', quality = 'q=1'] = part.split(';').map((piece) => piece.trim());
      return { tag, quality: Number(quality.replace('q=', '')) };
    })
    .filter(({ tag, quality }) => quality > 0 && isLanguageTag(tag))
    .toSorted((a, b) => b.quality - a.quality)
    .map(({ tag }) => tag);

  return match(wanted, LOCALES, FALLBACK);
}

export const languagePaths = () => LOCALES.map((lang) => ({ params: { lang } }));
