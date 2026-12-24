/** Trupeer recordings open their `href`; only entries with an `embed` play in the popup. */
export const videos = [
  {
    slug: 'invoice-to-pay',
    title: 'Invoice to Pay',
    info: 'Invoices from email, WhatsApp, and Slack, read and drafted before anyone re-keys them.',
    href: 'https://app.trupeer.ai/view/g747RfGIx/email-to-payment-invoice-automation',
    image:
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=960&h=600&q=80',
    alt: 'Calculator, pen, and invoices arranged on a clean desk',
    feature: true,
  },
  {
    slug: 'invoice-to-cash',
    title: 'Invoice to Cash',
    info: 'Billing matched to the customer, then reconciled when the payment lands.',
    href: 'https://app.trupeer.ai/view/sZrNVLsaC/invoice-to-cash-reconciliation',
    image: '/qll/hero-desk.png',
    alt: 'Woman at a desk checking invoices with a calculator and laptop',
    feature: true,
  },
  {
    slug: 'team-expenses',
    title: 'Team Expenses',
    info: 'Advances and claims checked against the budget before money moves.',
    href: 'https://app.trupeer.ai/view/hqRFhhlkK/employee-expense-reimbursement-workflow',
    image:
      'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=960&h=600&q=80',
    alt: 'Two colleagues reviewing work together at a table',
    feature: true,
  },
  {
    slug: 'bank-to-books',
    title: 'Bank to Books',
    info: 'Bank lines suggested into the right ledger and description in minutes.',
    href: 'https://app.trupeer.ai/view/BbgCgp3XZ/bank-statements-to-financial-reports',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=960&h=600&q=80',
    alt: 'Glass office towers in clear daylight',
  },
  {
    slug: 'document-approval',
    title: 'Document Approval',
    info: 'Duplicate invoices and out-of-policy spend flagged before they are posted.',
    href: 'https://app.trupeer.ai/view/LpR8NSQWD/duplicate-invoice-and-expense-budget-controls',
    image:
      'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=960&h=600&q=80',
    alt: 'A contract and pen on a clean white desk',
  },
  {
    slug: 'overview',
    title: 'Ledgerline in 60 seconds',
    info: 'A short look at capture, controls, and the drafted ledger entry.',
    href: 'https://youtu.be/SElwFjDrqLI',
    embed: 'https://www.youtube-nocookie.com/embed/SElwFjDrqLI?rel=0',
    image:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=960&h=600&q=80',
    alt: 'A small team around a laptop in a bright meeting room',
  },
];

/** YouTube answers to common product questions, shown in the Resources "Product features" tab. */
export const featureVideos = [
  {
    slug: 'how-ledgerline-is-different',
    title: 'How is LedgerLine different?',
    info: 'Connect several employee inboxes. Invoices are captured without anyone forwarding them.',
    id: 'lmuBo0HMIBA',
  },
  {
    slug: 'duplicate-invoices',
    title: 'Can LedgerLine detect duplicate invoices across multiple inboxes?',
    info: 'The first copy is processed. Later copies are flagged and stopped, whichever channel they come from.',
    id: 'luwh981ETts',
  },
  {
    slug: 'supporting-documents',
    title: 'Can LedgerLine process supporting documents beyond invoices?',
    info: 'Related files are grouped by a common reference number and stored together in the vault.',
    id: '1OsJOfH5Xw8',
  },
  {
    slug: 'invoice-line-items',
    title: 'How does LedgerLine extract and process invoice line items?',
    info: 'Description, quantity, and unit price are captured for each line, reviewed, then posted.',
    id: 'bpsbDJRLdBQ',
  },
  {
    slug: 'finance-review',
    title: 'How does LedgerLine flag invoices that need finance team review?',
    info: 'Missing or incorrect details can be edited, and nothing is posted without human approval.',
    id: 'z708tFRTyiw',
  },
].map(({ id, ...video }) => ({
  ...video,
  embed: `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`,
  image: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
}));

export const homeVideos = videos.filter((video) => video.feature);

export const interactiveDemos = [
  {
    slug: 'product-overview',
    title: 'Product overview',
    info: 'Click through the product from capture to the drafted entry.',
    id: 'cmufk4uzg1d6jqmg16tatl9ll',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=960&h=600&q=80',
  },
  {
    slug: 'invoice-to-pay',
    title: 'Invoice to Pay',
    info: 'Follow an invoice from the inbox through coding and the draft.',
    id: 'cmw0z86dt00t2qmx65nceofxy',
  },
  {
    slug: 'invoice-to-cash',
    title: 'Invoice to Cash',
    info: 'Raise the receivable and match the payment when it arrives.',
    id: 'cmwt3lzsu1az5qm24wvmqglm8',
  },
  {
    slug: 'invoice-approval',
    title: 'Invoice Approval',
    info: 'Walk an invoice through the approval route.',
    id: 'cmwn9qis40c04qmk16e8hc99g',
  },
  {
    slug: 'employee-expense-claim',
    title: 'Employee Expense Claim',
    info: 'Submit a claim and see the budget check before it is paid.',
    id: 'cmwnf96tb0joxqmk1h8bpdmo2',
  },
  {
    slug: 'duplicate-invoice-check',
    title: 'Duplicate Invoice check',
    info: 'See a repeat invoice get caught before it is posted.',
    id: 'cmwnqiagu000c2w0jbrzczfgf',
  },
  {
    slug: 'bank-to-books',
    title: 'Bank to Books',
    info: 'Code a bank line into the ledger from your history.',
    id: 'cmwnsve6213bsqmk14j9jmpmw',
  },
  {
    slug: 'document-mgt',
    title: 'Document Mgt',
    info: 'File the supporting documents with the entry.',
    id: 'cmwqrev3t0ddlqm24dh8bwkam',
  },
];

const homeDemoThumbs = {
  'invoice-to-pay': {
    image: '/qll/demo-invoice-to-pay.jpg',
    alt: 'Invoice to Pay demo showing mailbox setup and emails waiting for review',
  },
  'invoice-to-cash': {
    image: '/qll/demo-invoice-to-cash.jpg',
    alt: 'Invoice to Cash demo showing sales invoices ready for collection',
  },
  'employee-expense-claim': {
    image: '/qll/demo-expense-claim.jpg',
    alt: 'Employee expense claim demo showing budget remaining and a claim action',
  },
};

/** Homepage cards open the Trupeer recording of the same workflow. */
const homeDemoVideos = {
  'invoice-to-pay': 'invoice-to-pay',
  'invoice-to-cash': 'invoice-to-cash',
  'employee-expense-claim': 'team-expenses',
};

export const homeDemos = ['invoice-to-pay', 'invoice-to-cash', 'employee-expense-claim'].map((slug) => {
  const demo = interactiveDemos.find((item) => item.slug === slug);
  const { href } = videos.find((item) => item.slug === homeDemoVideos[slug]);
  return { ...demo, ...homeDemoThumbs[slug], href };
});

export function demoEmbed(id) {
  return `https://app.supademo.com/embed/${id}?embed_v=2&utm_source=embed`;
}

export function demoPoster(id) {
  return `https://app.supademo.com/api/demo/${id}/image`;
}

export function playbackSrc(item) {
  if (!item) return '';
  if (item.embed) return item.embed;
  if (item.id) return demoEmbed(item.id);
  return '';
}
