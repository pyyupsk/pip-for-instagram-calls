import { expect, test } from 'bun:test';
import { readdirSync } from 'node:fs';

import en from '../../public/_locales/en/messages.json';

const ROOT = `${import.meta.dir}/../../public/_locales`;
const STORE_LOCALES = new Set(
  'ar am bg bn ca cs da de el en en_AU en_GB en_US es es_419 et fa fi fil fr gu he hi hr hu id it ja kn ko lt lv ml mr ms nl no pl pt_BR pt_PT ro ru sk sl sr sv sw ta te th tr uk vi zh_CN zh_TW'.split(
    ' ',
  ),
);

test.each(readdirSync(ROOT))('%s is complete and fits the store', async (locale) => {
  const messages: Record<string, { message: string }> = await Bun.file(
    `${ROOT}/${locale}/messages.json`,
  ).json();

  expect(STORE_LOCALES.has(locale)).toBe(true);
  expect(Object.keys(messages)).toEqual(Object.keys(en));
  expect(Object.values(messages).every(({ message }) => message.trim() !== '')).toBe(true);
  expect(messages.name?.message.length).toBeLessThanOrEqual(75);
  expect(messages.description?.message.length).toBeLessThanOrEqual(132);
  // Meta does not allow a changed form of its name, such as "Instagramu".
  expect(JSON.stringify(messages)).not.toMatch(/Instagram\p{Script=Latin}/u);
});
