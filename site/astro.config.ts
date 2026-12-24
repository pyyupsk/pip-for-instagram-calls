import sitemap from '@astrojs/sitemap';
import { fonts } from '@pyyupsk/vite-fonts/astro';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://pip.fasu.dev',
  trailingSlash: 'always',
  integrations: [
    sitemap(),
    fonts({
      families: {
        sans: {
          family: 'Figtree',
          weights: ['variable'],
          variable: '--font-sans',
          fallback: ['system-ui', 'sans-serif'],
        },
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
