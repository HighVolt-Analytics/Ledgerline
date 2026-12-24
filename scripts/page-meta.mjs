/** Link-preview details for each shareable page. Social apps read these from the HTML and never run the app. */
export const SITE = 'https://quantumledgerline.com';

export const pages = [
  {
    file: 'resources',
    path: '/resources',
    title: 'Resources — Quantum Ledger Line',
    description: 'Case studies and videos from teams that moved documents and ledger posting onto Quantum Ledger Line.',
  },
  {
    file: 'resources-videos',
    path: '/resources?tab=videos',
    title: 'Product videos and interactive demos — Quantum Ledger Line',
    description: 'Watch Invoice to Pay, Invoice to Cash, Team Expenses, and Bank to Books, or click through an interactive demo.',
  },
  {
    file: 'resources-product-features',
    path: '/resources?tab=product-features',
    title: 'Product features — Quantum Ledger Line',
    description: 'Short videos on inbox capture, duplicate invoices, supporting documents, line items, and finance review.',
  },
  {
    file: 'products',
    path: '/products',
    title: 'Products — Quantum Ledger Line',
    description: 'Invoice to Pay, Invoice to Cash, Team Expenses, Document Approval, and Bank to Books in one system.',
  },
  {
    file: 'book-demo',
    path: '/book-demo',
    title: 'Book a demo — Quantum Ledger Line',
    description: 'Pick a time for a 30-minute demo and see your invoice-to-pay workflow mapped to your current ERP.',
  },
  {
    file: 'interactive-tour',
    path: '/interactive-tour',
    title: 'Interactive tour — Quantum Ledger Line',
    description: 'Click through the product from capture to the drafted ledger entry.',
  },
  {
    file: 'industries-spectra',
    path: '/industries/spectra',
    title: 'Spectra case study — Quantum Ledger Line',
    description: 'Scattered trade documents, posted as one audit-ready ledger entry.',
  },
  {
    file: 'industries-pactify',
    path: '/industries/pactify',
    title: 'Pactify case study — Quantum Ledger Line',
    description: 'A quarterly review cut from 6–7 hours to 1.',
  },
];

const esc = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The built index.html with one page's title, description, address, and image swapped in. */
export function pageHtml(indexHtml, page) {
  const url = esc(`${SITE}${page.path}`);
  const title = esc(page.title);
  const description = esc(page.description);
  const image = `${SITE}/share/page-${page.file}.jpg`;
  const swaps = [
    [/<title>[^<]*<\/title>/, `<title>${title}</title>`],
    [/(<meta name="description" content=")[^"]*/, `$1${description}`],
    [/(<link rel="canonical" href=")[^"]*/, `$1${url}`],
    [/(<meta property="og:title" content=")[^"]*/, `$1${title}`],
    [/(<meta property="og:description" content=")[^"]*/, `$1${description}`],
    [/(<meta property="og:url" content=")[^"]*/, `$1${url}`],
    [/(<meta property="og:image" content=")[^"]*/, `$1${image}`],
    [/(<meta property="og:image:alt" content=")[^"]*/, `$1${title}`],
  ];
  return swaps.reduce((html, [pattern, value]) => {
    if (!pattern.test(html)) throw new Error(`index.html is missing ${pattern}`);
    return html.replace(pattern, value);
  }, indexHtml);
}
