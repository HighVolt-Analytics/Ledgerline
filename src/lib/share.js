export const SHARE_SITE = 'https://quantumledgerline.com';

export const SHARE_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51 15.42 17.49"/><path d="M15.41 6.51 8.59 10.49"/></svg>';

export function shareOrigin() {
  if (typeof location === 'undefined') return SHARE_SITE;
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return SHARE_SITE;
  return location.origin.replace(/^http:\/\//i, 'https://');
}

export function pageKey(pathname = typeof location === 'undefined' ? '/' : location.pathname) {
  const path = String(pathname || '/').replace(/\/index\.html$/, '').replace(/\/$/, '') || '/';
  return path === '/'
    ? 'home'
    : path.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase();
}

export function slugId(text) {
  return String(text || 'card')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'card';
}

export function shareMeta(hash, pathname) {
  const id = String(hash || 'card').replace(/^#/, '');
  const key = `${pageKey(pathname)}--${id}`;
  const path = pathname || (typeof location === 'undefined' ? '/' : location.pathname);
  const landingPath = `${path === '/' ? '/' : path}#${id}`;
  const url = `${shareOrigin()}/share/${key}.html`;
  return {
    id,
    key,
    landing: landingPath,
    url,
    href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  };
}

export function shareAnchorHtml(hash, label, pathname) {
  const meta = shareMeta(hash, pathname);
  const safeLabel = String(label || 'this card')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
  return `<a class="share-link" data-share-key="${meta.key}" data-share-landing="${meta.landing}" href="${meta.href}" target="_blank" rel="noopener noreferrer" aria-label="Share ${safeLabel}">${SHARE_SVG}</a>`;
}
