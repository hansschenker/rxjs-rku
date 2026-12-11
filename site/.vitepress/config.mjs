import { defineConfig } from 'vitepress';
import sidebar from './sidebar.generated.json';

export default defineConfig({
  lang: 'en-US',
  title: 'RxJS RKU',
  description: 'Technology-neutral descriptions of reactive behavior.',
  base: '/rxjs-rku/',
  srcDir: 'content',
  cleanUrls: false,
  // Generic type notation such as Workflow<R> is text, not a Vue component.
  markdown: { html: false },
  themeConfig: {
    nav: [
      { text: 'Catalog', link: '/cards/' },
      { text: 'RKU template', link: '/guide/#card-contract' },
      { text: 'Related projects', items: [
        { text: 'RxJS RAG', link: 'https://github.com/hansschenker/rxjs-rag' },
        { text: 'RxJS Construction Engine', link: 'https://github.com/hansschenker/rxjs-cse' },
        { text: 'Semantic topology', link: 'https://github.com/hansschenker/rxjs-semantic-topology' },
        { text: 'Operator semantic template', link: 'https://github.com/hansschenker/rxjs-ops' }
      ] }
    ],
    sidebar,
    search: { provider: 'local' },
    outline: { level: [2, 3], label: 'On this card' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/hansschenker/rxjs-rku' }],
    footer: { message: 'Reactive behavior first. Implementation second.' }
  }
});
