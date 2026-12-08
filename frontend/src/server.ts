import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { environment } from './environments/environment';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();
// ---- sitemap.xml: products aur collections API se (10 minute cache) ----
const SITE_URL = process.env['SITE_URL'] || 'https://hhfabrics.pk';
const API_URL = process.env['API_URL'] || environment.apiUrl;
const SITEMAP_STATIC = ['/', '/shop', '/about', '/contact', '/faq', '/wholesale', '/swatch-request', '/suit-length-guide', '/fabric-care', '/policy/shipping', '/policy/returns', '/policy/privacy', '/policy/terms'];
const SITEMAP_TTL_MS = 10 * 60 * 1000;
let sitemapCache: { at: number; xml: string } | null = null;
const xmlEscape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

app.get('/sitemap.xml', async (_req, res) => {
  try {
    let xml = sitemapCache && Date.now() - sitemapCache.at < SITEMAP_TTL_MS ? sitemapCache.xml : '';
    if (!xml) {
      const paths = [...SITEMAP_STATIC];
      let apiOk = false;
      try {
        const r = await fetch(`${API_URL}/products`);
        if (r.ok) {
          const list = (await r.json()) as { slug?: string; categorySlug?: string }[];
          const cats = new Set<string>();
          for (const p of list) {
            if (p.slug) paths.push(`/product/${encodeURIComponent(p.slug)}`);
            if (p.categorySlug) cats.add(p.categorySlug);
          }
          for (const c of cats) paths.push(`/shop/${encodeURIComponent(c)}`);
          apiOk = true;
        }
      } catch { /* API band: sirf fixed pages wala sitemap dikhayenge */ }
      xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + paths.map(p => `  <url><loc>${xmlEscape(SITE_URL + p)}</loc></url>`).join('\n')
        + '\n</urlset>\n';
      if (apiOk) sitemapCache = { at: Date.now(), xml };
    }
    res.type('application/xml').send(xml);
  } catch {
    res.status(502).type('text/plain').send('Sitemap temporarily unavailable');
  }
});

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
