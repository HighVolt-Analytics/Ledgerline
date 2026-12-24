import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { pageKey, shareAnchorHtml, slugId } from '../lib/share';

const AUTO_SELECTORS = [
  '.hero-copy',
  '.hero-video',
  '.industry-card-motion',
  '#integrations .integrations-layout',
  '.how-board',
  '.how-tab-video',
  '.how-step',
  '.phone',
  '#team .wrap',
  '.presence-map',
  '.presence-office',
  '.qll-price-card',
  '#close .wrap',
  '.study-card',
  '.story-result',
  '.story-row',
  '.book-hero .wrap',
  '.book-panel',
  '.book-success',
  'main article',
  '.interactive-tour-share',
];

function labelFor(el) {
  const named = el.getAttribute('data-share-label');
  if (named) return named.replace(/\s+/g, ' ').trim();
  const heading = el.querySelector('h1, h2, h3, h4, .how-step-title, .story-row__label, figcaption, .qll-price-top h3, .industry-card-copy h3');
  const text = (heading?.innerText || heading?.textContent || el.getAttribute('aria-label') || 'this card').replace(/\s+/g, ' ').trim();
  return text || 'this card';
}

function ensureId(el, claimed) {
  const preset = el.getAttribute('data-share');
  if (preset) {
    el.id = preset;
    claimed.add(preset);
    return preset;
  }
  if (el.id) {
    claimed.add(el.id);
    return el.id;
  }
  const base = slugId(labelFor(el));
  let id = base;
  let n = 2;
  while (document.getElementById(id) || claimed.has(id)) id = `${base}-${n++}`;
  el.id = id;
  claimed.add(id);
  return id;
}

function mountOn(el, claimed) {
  if (!el || el.closest('header, footer, nav, .fh-library') || el.classList.contains('share-link')) return;
  if (el.classList.contains('demo-pop__card')) {
    el.classList.add('share-host');
    return;
  }
  const id = ensureId(el, claimed);
  const expected = `${pageKey()}--${id}`;
  const links = [...el.querySelectorAll(':scope > .share-link')];
  let existing = links.find((link) => link.dataset.shareKey === expected) || null;
  links.forEach((link) => {
    if (link !== existing) link.remove();
  });
  el.classList.add('share-host');
  if (existing) {
    if (existing !== el.lastElementChild) el.appendChild(existing);
    return;
  }
  el.insertAdjacentHTML('beforeend', shareAnchorHtml(id, labelFor(el)));
}

export function mountCardShares(root = document) {
  const claimed = new Set();
  root.querySelectorAll('[data-share]').forEach((el) => mountOn(el, claimed));
  AUTO_SELECTORS.forEach((selector) => {
    root.querySelectorAll(selector).forEach((el) => {
      if (el.classList.contains('how-flow-arrow')) return;
      if (el.hasAttribute('data-share')) return;
      mountOn(el, claimed);
    });
  });
}

function revealHiddenTarget(el) {
  const panel = el.closest('[hidden]');
  if (!panel) return;
  const group = panel.parentElement;
  if (!group) return;
  const panels = [...group.querySelectorAll(':scope > [role="tabpanel"], :scope > [hidden]')];
  const index = panels.indexOf(panel);
  const tabs = [...document.querySelectorAll('#product [role="tab"]')];
  if (index >= 0 && tabs[index]) tabs[index].click();
}

export function openSharedCard() {
  const id = decodeURIComponent((location.hash || '').replace(/^#/, ''));
  if (!id) return;
  const scrollToId = (targetId) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    revealHiddenTarget(target);
    const headerH = 72;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  };
  requestAnimationFrame(() => {
    scrollToId(id);
    window.setTimeout(() => scrollToId(id), 180);
  });
}

export default function CardShares() {
  const { pathname, hash, search } = useLocation();

  useEffect(() => {
    let frame = 0;
    const run = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        // Skip a late run after the visitor has moved to another page.
        if (window.location.pathname === pathname) mountCardShares(document);
      });
    };
    run();
    const observer = new MutationObserver(run);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-share', 'data-share-label'] });
    const timer = window.setTimeout(run, 250);
    const later = window.setTimeout(run, 800);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(later);
      observer.disconnect();
    };
  }, [pathname, search]);

  useEffect(() => {
    openSharedCard();
  }, [pathname, hash]);

  return null;
}
