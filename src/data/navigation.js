export const productNav = [
  { label: 'Invoice to Pay', slug: 'invoice-to-pay', tab: 0 },
  { label: 'Invoice to Cash', slug: 'invoice-to-cash', tab: 1 },
  { label: 'Team Expenses Mgt', slug: 'team-expenses', tab: 2 },
  { label: 'Document Approval', slug: 'document-approval', tab: 'document' },
  { label: 'Bank to Books', slug: 'bank-to-books', tab: 'bank' },
];

/** Homepage sections in page order, then Resources. */
export const navLinks = [
  { label: 'Product', id: 'product' },
  { label: 'Industries', menu: 'industries' },
  { label: 'Demos', id: 'demos' },
  { label: 'Integrations', id: 'integrations' },
  { label: 'Security', id: 'security' },
  { label: 'How it works', id: 'how-it-works' },
  { label: 'Customer stories', id: 'customer-stories' },
  { label: 'Team', id: 'team' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'Resources', path: '/resources' },
];

/** The interactive demos inside the Resources videos tab. */
export const tourPath = '/resources?tab=videos#interactive-demos';
export const resourcesPath = '/resources';
export const videosPath = '/resources?tab=videos';
export const productsPath = '/products';
export const partnershipPath = '/partnership';
/** Primary Book a Demo page for Ledgerline (site=ledgerline booking flow). */
export const bookDemoPath = '/book-demo';
export const savingsOpportunityPath = '/opportunity-calculator/index.html';

export const SUPADEMO_ID = 'cmufk4uzg1d6jqmg16tatl9ll';
export const SUPADEMO_EMBED_SRC = `https://app.supademo.com/embed/${SUPADEMO_ID}?embed_v=2&utm_source=embed`;

export const TOUR_SUPADEMO_ID = 'cmvaqltkk0lhhqmb3pxq8qw4f';
export const TOUR_SUPADEMO_EMBED_SRC = `https://app.supademo.com/embed/${TOUR_SUPADEMO_ID}?embed_v=2&utm_source=embed`;

export const footerProductLinks = ['Product', 'How it works', 'Changelog', 'Status'];
export const footerCompanyLinks = ['Company', 'Security', 'Privacy', 'Terms', 'Contact'];

export const externalLinks = {
  signup: 'https://ledgerlink.highvolt.tech/signup',
  signin: 'https://ledgerlink.highvolt.tech/login',
  getStarted: 'https://ledgerlink.highvolt.tech/get-started',
  demoVideo: 'https://youtu.be/SElwFjDrqLI',
  website: 'https://highvolt.tech',
};
