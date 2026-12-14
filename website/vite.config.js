import { defineConfig } from 'vite';

/**
 * Fills the <!--slot:name--> markers in index.html with HTML built from
 * src/content/site.js. The output page is fully static: all text is in the
 * HTML before any JavaScript runs (fast first paint, good for SEO).
 */
function contentSlots() {
  return {
    name: 'content-slots',
    async transformIndexHtml(html, ctx) {
      const r = ctx.server
        ? await ctx.server.ssrLoadModule('/src/ui/render.js')
        : await import('./src/ui/render.js');
      const m = r.meta();
      return html
        .replaceAll('%TITLE%', m.title)
        .replaceAll('%DESCRIPTION%', m.description)
        .replace('<!--slot:jsonld-->', r.jsonLd())
        .replace(/<!--slot:(\w+)-->/g, (_, name) => (typeof r[name] === 'function' ? r[name]() : ''));
    },
    // Editing the content file reloads the page in `npm run dev`.
    handleHotUpdate({ file, server }) {
      if (file.includes('/src/content/') || file.includes('/src/ui/render.js')) {
        server.moduleGraph.invalidateAll();
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    },
  };
}

// base './' keeps asset paths relative, so the build works on Netlify,
// in a sub-folder, or on a preview host.
export default defineConfig({
  base: './',
  plugins: [contentSlots()],
  // three.js (~140 kB gzipped) loads lazily after the text, so its size is expected.
  build: { target: 'es2020', chunkSizeWarningLimit: 700 },
});
