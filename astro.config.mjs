import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// sitemap：Googleなどの検索エンジンに、サイトのページの一覧を渡す（/sitemap-index.xml が自動でできる）
export default defineConfig({
  site: 'https://kokoro-yoga.eigokb.workers.dev',
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes('/cards/story/') })],
});
