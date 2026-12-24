import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageHtml, pages } from './scripts/page-meta.mjs';
import { phpBin, phpSqliteArgs } from './scripts/php-cli.mjs';

const PARTNERSHIP = /^\/partnership(?:\/(?:signup|signin|checkout|portal(?:\/(?:clients|commissions|payouts|share|settings))?))?\/?$/;
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PARTNER_API_PORT = Number(process.env.PARTNER_API_PORT || 8791);

function partnershipRoutes() {
  return {
    name: 'partnership-routes',
    configureServer(server) {
      const php = startPartnerApi();
      server.middlewares.use(serveProgramGuide);
      server.middlewares.use(proxyPartnerApi);
      server.middlewares.use(servePartnership);
      const stop = () => {
        if (php && !php.killed) php.kill('SIGTERM');
      };
      server.httpServer?.once('close', stop);
      process.once('exit', stop);
    },
    configurePreviewServer(server) {
      const php = startPartnerApi();
      server.middlewares.use(serveProgramGuide);
      server.middlewares.use(proxyPartnerApi);
      server.middlewares.use(servePartnership);
      const stop = () => {
        if (php && !php.killed) php.kill('SIGTERM');
      };
      server.httpServer?.once('close', stop);
      process.once('exit', stop);
    },
  };
}

function startPartnerApi() {
  const publicDir = path.join(ROOT, 'public');
  const router = path.join(publicDir, 'api', 'router.php');
  let child;
  try {
    child = spawn(
      phpBin(),
      [...phpSqliteArgs(), '-S', `127.0.0.1:${PARTNER_API_PORT}`, '-t', publicDir, router],
      {
        stdio: 'ignore',
        windowsHide: true,
        env: {
          ...process.env,
          PARTNER_DB_PATH: process.env.PARTNER_DB_PATH || path.join(publicDir, 'api', 'data', 'partners.dev.sqlite'),
        },
      },
    );
  } catch {
    return null;
  }
  child.on('error', () => {});
  return child;
}

const GUIDE_FILE_URL = 'https://ai.highvolt.tech/api/website-chatbot/public/collateral/share/AB6dnasri4WbYATOWDL3LSYD6E4-ebLx/content?disposition=attachment';
const GUIDE_FILE_NAME = 'Quantum Ledger Line Partner Program Guide.pdf';

function serveProgramGuide(req, res, next) {
  const url = req.url || '/';
  if ((url.split('?')[0]) !== '/api/partners/program-guide.php') return next();
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.end();
    return;
  }
  fetch(GUIDE_FILE_URL)
    .then(async (upstream) => {
      const body = Buffer.from(await upstream.arrayBuffer());
      if (!upstream.ok || body.subarray(0, 4).toString() !== '%PDF') {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end('The program guide could not be downloaded.');
        return;
      }
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${GUIDE_FILE_NAME}"`);
      res.setHeader('Content-Length', body.length);
      res.setHeader('Cache-Control', 'private, max-age=300');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (req.method === 'HEAD') res.end();
      else res.end(body);
    })
    .catch(() => {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('The program guide could not be downloaded.');
    });
}

function proxyPartnerApi(req, res, next) {
  const url = req.url || '/';
  if (!url.startsWith('/api/partners')) return next();
  const headers = { ...req.headers, host: `127.0.0.1:${PARTNER_API_PORT}` };
  const proxy = http.request(
    {
      hostname: '127.0.0.1',
      port: PARTNER_API_PORT,
      path: url,
      method: req.method,
      headers,
    },
    (upstream) => {
      res.writeHead(upstream.statusCode || 502, upstream.headers);
      upstream.pipe(res);
    },
  );
  proxy.on('error', () => {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'partner_api_unavailable', message: 'Start PHP partner API (php -S) for local auth.' }));
  });
  req.pipe(proxy);
}

function servePartnership(req, res, next) {
  const raw = req.url || '/';
  const q = raw.indexOf('?');
  const path = q === -1 ? raw : raw.slice(0, q);
  const search = q === -1 ? '' : raw.slice(q);
  if (path === '/opportunity-calculator' || path === '/opportunity-calculator/') {
    req.url = `/opportunity-calculator/index.html${search}`;
  }
  if (path === '/partners' || path === '/partners/' || path === '/partners/index.html') {
    res.statusCode = 302;
    res.setHeader('Location', '/partnership');
    res.end();
    return;
  }
  if (PARTNERSHIP.test(path)) req.url = `/partners/index.html${search}`;
  next();
}

/**
 * The partner portal's plain files (public/partners) are cached by browsers for 7 days. After the build, point
 * index.html at app.js / styles.css with a content hash (?v=...), so every release is picked up at once and
 * unchanged files stay cached.
 */
function partnerAssetVersions() {
  return {
    name: 'partner-asset-versions',
    apply: 'build',
    closeBundle() {
      const dir = path.join(ROOT, 'dist', 'partners');
      const htmlPath = path.join(dir, 'index.html');
      if (!fs.existsSync(htmlPath)) return;
      let html = fs.readFileSync(htmlPath, 'utf8');
      for (const file of ['app.js', 'styles.css']) {
        const hash = createHash('sha256').update(fs.readFileSync(path.join(dir, file))).digest('hex').slice(0, 12);
        // "/partners/app.js" or "/partners/styles.css?v=anything", up to the closing quote.
        const ref = new RegExp(`/partners/${file.replace(/\./g, '\\.')}(\\?v=[^"']*)?(?=["'])`, 'g');
        if (!html.match(ref)) throw new Error(`partners/index.html does not reference ${file}`);
        html = html.replace(ref, `/partners/${file}?v=${hash}`);
      }
      fs.writeFileSync(htmlPath, html);
    },
  };
}

/** Write dist/pages/<page>.html with that page's own link preview; .htaccess serves them at the real addresses. */
function pagePreviews() {
  return {
    name: 'page-previews',
    apply: 'build',
    writeBundle({ dir }) {
      const indexHtml = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
      fs.mkdirSync(path.join(dir, 'pages'), { recursive: true });
      for (const page of pages) fs.writeFileSync(path.join(dir, 'pages', `${page.file}.html`), pageHtml(indexHtml, page));
    },
  };
}

export default defineConfig({
  plugins: [partnershipRoutes(), react(), partnerAssetVersions(), pagePreviews()],
  server: {
    proxy: {
      '/booking-api': {
        target: process.env.BOOKING_FUNCTIONS_DEV_URL || 'http://127.0.0.1:7071',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/booking-api/, ''),
      },
    },
  },
});
