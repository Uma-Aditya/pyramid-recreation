import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const template = await readFile('dist/index.html', 'utf8');
const server = await createServer({
  // Keep production pre-rendering from invalidating a running dev server.
  cacheDir: 'node_modules/.vite-prerender',
  mode: 'production',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  resolve: { alias: { 'react-router-dom': 'react-router' } },
  ssr: { noExternal: ['gsap'] },
});
try {
  const { render, pages, origin } = await server.ssrLoadModule('/src/entry-server.jsx');
  const paths = Object.keys(pages);
  for (const path of [...paths, '/404']) {
    const markup = await render(path);
    // React hoists document metadata ahead of the application markup.
    const head = markup.match(/^(?:(?:<link |<meta )[^>]*>|<title>[^<]*<\/title>)+/)?.[0];
    const main = markup.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    if (!head || !main?.includes('<h1') || markup.match(/<h1[ >]/g)?.length !== 1) {
      throw Error('Missing static main content for ' + path + ': ' + main?.slice(0, 150));
    }
    if (pages[path]) {
      const description = pages[path][1];
      if (description.length < 100 || description.length > 130 ||
          (head.match(/rel="canonical"/g) || []).length !== 1) {
        throw Error('Check description length or duplicate canonical for ' + path);
      }
      const graph = markup.match(/<script type="application\/ld\+json">([^<]*)<\/script>/);
      if (!head.includes('rel="canonical" href="' + origin + path + '"') ||
          !head.includes('name="description"') || !graph || !JSON.parse(graph[1])['@graph']?.length) {
        throw Error('Missing SEO metadata for ' + path);
      }
      const schema = JSON.parse(graph[1]);
      const nodes = schema['@graph'];
      const ids = new Set(nodes.map(node => node['@id']));
      const org = nodes.find(node => node['@type'] === 'EducationalOrganization');
      if (schema['@context'] !== 'https://schema.org' || ids.size !== nodes.length ||
          nodes.some(node => !node['@type'] || !node['@id']?.startsWith(origin + '/')) ||
          !org?.name || !org?.contactPoint?.telephone || org.sameAs?.length !== 2 ||
          !['www.linkedin.com', 'www.instagram.com'].every(host =>
            org.sameAs.some(url => new URL(url).hostname === host && markup.includes('href="' + url + '"')))) {
        throw Error('Invalid schema or missing profile links on ' + path);
      }
      JSON.parse(graph[1], (key, value) => {
        if (key === '@id' && !ids.has(value)) throw Error('Unresolved schema reference ' + value);
        return value;
      });
      if (!nodes.some(node => node.url === origin + path && node.description === description && node.isPartOf)) {
        throw Error('Page schema does not match metadata for ' + path);
      }
    }
    const html = template
      .replace('</head>', () => head + '</head>')
      .replace('<div id="root"></div>', () => '<div id="root">' + markup.slice(head.length) + '</div>');
    const dir = path === '/404' ? 'dist' : 'dist' + path;
    await mkdir(dir, { recursive: true });
    await writeFile(dir + (path === '/404' ? '/404.html' : '/index.html'), html);
  }
  const entries = paths.map(path => '  <url><loc>' + origin + path + '</loc></url>');
  await writeFile('dist/sitemap.xml', ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, '</urlset>', ''].join('\n'));
  await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n');
} finally {
  await server.close();
}
