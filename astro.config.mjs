import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://kokoro-yoga.eigokb.workers.dev',
  integrations: [mdx()],
});
