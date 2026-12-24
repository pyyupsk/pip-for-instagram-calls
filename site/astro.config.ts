import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import { fonts } from '@pyyupsk/vite-fonts/astro';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { SITE_HOST } from './src/utils/site.ts';

export default defineConfig({
  site: `https://${SITE_HOST}`,
  adapter: cloudflare({ imageService: 'passthrough' }),
  session: false,
  integrations: [
    sitemap({ filter: (page) => !/\/(welcome|goodbye)\//.test(page) }),
    fonts({
      families: {
        sans: {
          family: 'Figtree',
          weights: ['variable'],
          subsets: ['latin', 'latin-ext'],
          // Never swaps the font under text that is already on the screen.
          display: 'optional',
          variable: '--font-sans',
          // On Linux, system-ui can pick a handwriting font for Arabic.
          fallback: ['Noto Sans Arabic', 'system-ui', 'sans-serif'],
        },
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
