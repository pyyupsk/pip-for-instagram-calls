import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import { fonts } from '@pyyupsk/vite-fonts/astro';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://pip.fasu.dev',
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
          variable: '--font-sans',
          // On Linux, system-ui can pick a handwriting font for Arabic.
          fallback: ['Noto Sans Arabic', 'system-ui', 'sans-serif'],
        },
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
