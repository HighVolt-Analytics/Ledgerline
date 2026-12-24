import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { BarChart3, Check, ChevronLeft, ChevronRight, Clock, Database, FileText, PiggyBank, Receipt, ShieldCheck, Sparkles } from 'lucide-react';
import Header from '../components/layout/Header';
import Logo from '../components/ui/Logo';
import VideoCard from '../components/ui/VideoCard';
import HeroProductStage from '../components/sections/HeroProductStage';
import TeamSection from '../components/sections/TeamSection';
import { bookDemoPath, externalLinks, productNav, resourcesPath, savingsOpportunityPath, tourPath, videosPath } from '../data/navigation';
import { industries } from '../data/industries';
import { homeDemos } from '../data/videos';
import { scrollToSection } from '../utils/scroll';
import '../fuse-home.css';

const logos = [
  ['Xero', '/integrations/xero.svg'],
  ['QuickBooks', '/integrations/quickbooks.svg'],
  ['NetSuite', '/integrations/netsuite.svg'],
  ['SAP', '/integrations/sap.svg'],
  ['Zoho', '/integrations/zoho.svg'],
  ['Slack', '/integrations/slack.svg'],
  ['Stripe', '/integrations/stripe.svg'],
  ['Microsoft 365', '/integrations/microsoft365.png'],
  ['Oracle', '/integrations/oracle.svg'],
  ['MYOB', '/integrations/myob.svg'],
  ['Tally', '/integrations/tally.png', 'is-tally'],
  ['WhatsApp', '/integrations/whatsapp.svg'],
  ['Plaid', '/integrations/plaid.svg'],
  ['Google Drive', '/integrations/googledrive.svg'],
  ['Viber', '/integrations/viber.svg'],
  ['Zapier', '/integrations/zapier.svg'],
];

const heroIntegrations = [
  ['SAP', '/integrations/sap.svg', 'is-wide'],
  ['Xero', '/integrations/xero.svg'],
  ['QuickBooks', '/integrations/quickbooks.svg'],
  ['Tally', '/integrations/tally.png', 'is-tally'],
  ['Microsoft 365', '/integrations/microsoft365.png'],
];

/** Integrations shown further down the page but not in the hero row. */
const moreIntegrations = logos.filter(([name]) => !heroIntegrations.some(([hero]) => hero === name));

const clients = [
  { name: 'Spectra', logo: '/clients/spectra.png' },
  { name: 'Pactify', logo: '/clients/pactify.png', imgClass: 'is-white' },
  { name: 'AIRA Consulting', logo: '/partners/aira-consulting.png', imgClass: 'is-large' },
  { name: 'T+A', logo: '/clients/t-plus-a.png', showName: true },
  { name: 'Tachyons Lifescience Private Limited', logo: '/clients/tachyons.png', showName: true },
  { name: 'R&B', logo: '/clients/r-and-b.png' },
];

// Repeated so the short list fills wide screens; the track slides by half its width, so keep this even.
const CLIENT_REPEATS = 6;

const txns = [
  { id: 'shopify', name: 'Shopify', meta: 'Jan 9, 2024 · Subscription', amount: '-$79.00' },
  { id: 'airbnb', name: 'Airbnb', meta: 'Feb 8, 2024 · Travel', amount: '-$320.00' },
  { id: 'slack', name: 'Slack', meta: 'Dec 12, 2024 · Software', amount: '-$12.50' },
  { id: 'starbucks', name: 'Starbucks', meta: 'Aug 22, 2024 · Meals', amount: '-$6.40' },
  { id: 'canva', name: 'Canva', meta: 'Jun 20, 2024 · Subscription', amount: '-$12.75' },
];

const features = [
  {
    id: 'invoice-to-pay',
    title: 'Invoice to Pay',
    body: 'Collects invoices across multiple channels. Reads and extracts invoice details automatically. Prepares entries for finance review. Your team approves and pays.',
    image: '/qll/industries/accounting.png',
    imageAlt: 'Calculator and ledger sheets on a desk',
  },
  {
    id: 'team-expenses',
    title: 'Team Expenses',
    body: 'Employees submit claims and advances. Approvals follow your configured approval chain. Tracks budgets against actual spending. Flags overspending before month-end.',
    visual: 'approval',
  },
  {
    id: 'invoice-to-cash',
    title: 'Invoice to Cash',
    body: 'Captures customer invoices automatically. Extracts invoice details for you. Imports bank payments automatically. Matches payments against open invoices.',
    image: '/qll/industries/professional.png',
    imageAlt: 'Two colleagues shaking hands across a meeting table',
  },
  {
    id: 'bank-to-books',
    title: 'Bank to Books',
    body: 'Imports bank transactions automatically. Sorts and classifies every transaction. Prepares financial statements for you. Connects bank statements to balance sheets.',
    visual: 'fx',
  },
  {
    id: 'document-management',
    title: 'Document Bundling',
    body: 'Bundles invoices with supporting documents. Keeps related documents together automatically. Stores everything in one secure vault. Find documents whenever you need them.',
    image:
      'https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1?auto=format&fit=crop&w=800&h=832&q=80',
    imageAlt: 'Printed documents stacked on a grey desk',
  },
];

const details = [
  {
    id: 'controls',
    kicker: 'Invoices in. Ledgers out.',
    title: 'Every supplier invoice sorted, approved and posted, without re-keying.',
    body: 'LedgerLine picks up invoices from email, WhatsApp, Viber or Slack, reads them against your rules, and posts them to your accounting platform once they’re approved.',
    points: [
      'Flag missing purchase orders or goods receipts early.',
      'Store invoices with supporting documents in one vault.',
      'Verify new vendors before processing payments.',
      'Set rules to control which invoices get captured.',
    ],
    tone: 'slate',
    screen: '/qll/app-approvals.png',
  },
  {
    kicker: 'Invoice to Cash and Bank to Books',
    title: 'Know who has paid. Have your books ready.',
    body: 'Invoices you raise are captured automatically, and your bank feed flows in by itself, so your accounts reflect what actually happened.',
    points: [
      'Financial statements prepared directly from bank statements.',
      'Similar transactions grouped with suggested ledger classifications.',
      'Bank payments imported and matched to open invoices.',
      'Customer invoices captured with details extracted automatically.',
    ],
    tone: 'blue',
    screen: '/qll/app-capture.png',
  },
  {
    kicker: 'Expenses on the go',
    title: 'Claim it on your phone. Get paid without the paperwork.',
    body: 'Employees snap the receipt, submit a claim or request an advance, and it goes to the right approver and then to payments.',
    points: [
      'Submit claims and advances through the mobile app.',
      'Route approvals automatically through your approval chain.',
      'Flag duplicate receipts to prevent double reimbursements.',
      'Track budgets against actual spending in real time.',
    ],
    tone: 'violet',
    screen: '/qll/app-home.png',
  },
];

const DETAIL_AUTO_MS = 7000;

const metrics = [
  [<>95<sup>%+</sup></>, 'First-pass coding without a manual re-key'],
  ['<30s', 'From an approved invoice to a journal entry'],
  ['6', 'Control gates from receipt through payment'],
  ['$0.00', 'Reconciliation delta across debits, credits, and payments'],
];

const steps = [
  ['01', 'Connect your accounts', 'Link email, chat, and the accounting system. Ledgerline syncs documents into one queue.'],
  ['02', 'Set your policies', 'Define budgets, approval routes, and coding rules for every team and entity.'],
  ['03', 'Invite your team', 'Staff submit from the app or chat. Finance reviews exceptions and posts the draft.'],
];

const stories = [
  {
    href: '/industries/spectra',
    company: 'Spectra',
    image: '/qll/industries/spectra-hero.jpg',
    result: 'One commercial invoice number for the whole shipment',
    quote:
      'Spectra’s shipments cross countries, languages, and currencies. Ledgerline collects, classifies, validates, and posts from one commercial invoice number.',
  },
  {
    href: '/industries/pactify',
    company: 'Pactify',
    image: '/qll/industries/accounting.png',
    result: 'A quarterly review cut from 6–7 hours to 1',
    quote:
      'Pactify’s client sends 120 to 150 invoices in a couple of days. Invoice to Pay drafts the entries, and consultancy fees for the work dropped by half.',
  },
];

/** Gets the rainbow database icon on every pricing card. */
const DATA_RESIDENCY = 'Data residency in your country';

const plans = [
  {
    name: 'Small Business',
    desc: 'For teams that want invoices captured, checked, and drafted without a long setup.',
    price: 'US$100',
    suffix: '/ month',
    features: ['10 page documents included', '2 hr onboarding & setup call', 'Additional page: US$0.30', 'Secured by Microsoft', DATA_RESIDENCY],
    cta: 'Sign up here',
    href: externalLinks.getStarted,
    external: true,
  },
  {
    name: 'Medium Business',
    desc: 'For growing finance teams that need more volume, onboarding time, and a lower page rate.',
    price: 'US$150',
    suffix: '/ month',
    popular: true,
    features: ['25 page documents included', '6 hr onboarding & setup call', 'Additional page: US$0.25', 'Secured by Microsoft', DATA_RESIDENCY],
    cta: 'Sign up here',
    href: externalLinks.getStarted,
    external: true,
  },
  {
    name: 'Enterprise',
    desc: 'Custom rollout, volume pricing, and a dedicated contact for multi-entity teams.',
    price: 'Custom',
    features: ['Tailored onboarding', 'Volume-based pricing', 'Dedicated support', 'Secured by Microsoft', DATA_RESIDENCY],
    cta: 'Contact sales',
    href: 'mailto:sales@highvolt.tech',
    email: 'sales@highvolt.tech',
  },
];

const securityPoints = [
  { n: '1', title: 'End-to-end encryption', line: 'Encrypted in transit and at rest.' },
  { n: '2', title: 'Role-based access control', line: 'Permissions for every role and team.' },
  { n: '3', title: 'Expense Management', line: 'Anomalies flagged as they happen.' },
];

const securityList = {
  hidden: {},
  show: { transition: { staggerChildren: 0.22, delayChildren: 0.08 } },
};

const securityItem = {
  hidden: { opacity: 0, x: 28 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

function Donut({ pct, color, track = '#e8eef3', size = 46 }) {
  const r = 15.5;
  const c = 2 * Math.PI * r;
  const dash = (pct / 100) * c;
  const gap = ((100 - pct) / 2) * 3.6;
  const rot = pct > 50 ? -90 - gap : -90;
  return (
    <svg width={size} height={size} viewBox="0 0 42 42" aria-hidden="true">
      <circle cx="21" cy="21" r={r} fill="none" stroke={track} strokeWidth="4.5" />
      <circle
        cx="21"
        cy="21"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c - dash}`}
        transform={`rotate(${rot} 21 21)`}
      />
    </svg>
  );
}

function MerchantIcon({ id }) {
  if (id === 'shopify') {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="11" fill="#95BF47" />
        <path d="M14.2 16.2h11.6l-.9 11.4a1.2 1.2 0 0 1-1.2 1.1H16.3a1.2 1.2 0 0 1-1.2-1.1l-.9-11.4Z" fill="#fff" />
        <path d="M16.4 16.2v-1.1a3.6 3.6 0 0 1 7.2 0v1.1" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M18.2 20.6c.35 1.5 1.05 2.2 1.8 2.2s1.45-.7 1.8-2.2" fill="none" stroke="#95BF47" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'airbnb') {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="11" fill="#fff" />
        <path
          fill="#FF5A5F"
          d="M20 8.4c.7 0 1.3.6 1.9 1.6.8 1.5 1.7 3.7 2.8 6.4 1.4 3.3 2.6 7.1 2.6 9.2 0 2.8-2 5-4.8 5-1.7 0-2.9-.8-3.4-1.8-.5 1-1.8 1.8-3.4 1.8-2.8 0-4.8-2.2-4.8-5 0-2.1 1.2-5.9 2.6-9.2 1.1-2.7 2-4.9 2.8-6.4.6-1 1.2-1.6 1.9-1.6Zm0 3.1c-.35.55-.9 1.6-1.6 3.4-1.15 2.8-2.3 6.2-2.3 7.9 0 1.5.9 2.6 2.15 2.6.8 0 1.35-.45 1.6-1.1.2-.55.55-.8 1-.8s.8.25 1 .8c.25.65.8 1.1 1.6 1.1 1.25 0 2.15-1.1 2.15-2.6 0-1.7-1.15-5.1-2.3-7.9-.7-1.8-1.25-2.85-1.6-3.4Z"
        />
      </svg>
    );
  }
  if (id === 'slack') {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="11" fill="#fff" />
        <g transform="translate(8.2 8.2)">
          <path fill="#E01E5A" d="M6.1 13.6A2.55 2.55 0 1 1 3.55 11h2.55v2.6Zm1.25 0a2.55 2.55 0 1 1 5.1 0v6.4a2.55 2.55 0 1 1-5.1 0v-6.4Z" />
          <path fill="#36C5F0" d="M9.9 6.1A2.55 2.55 0 1 1 12.45 3.55V6.1H9.9Zm0 1.25a2.55 2.55 0 1 1 0 5.1H3.5a2.55 2.55 0 1 1 0-5.1h6.4Z" />
          <path fill="#2EB67D" d="M17.4 9.9a2.55 2.55 0 1 1 2.55 2.55H17.4V9.9Zm-1.25 0a2.55 2.55 0 1 1-5.1 0V3.5a2.55 2.55 0 1 1 5.1 0v6.4Z" />
          <path fill="#ECB22E" d="M13.6 17.4a2.55 2.55 0 1 1-2.55 2.55V17.4h2.55Zm0-1.25a2.55 2.55 0 1 1 0-5.1h6.4a2.55 2.55 0 1 1 0 5.1h-6.4Z" />
        </g>
      </svg>
    );
  }
  if (id === 'starbucks') {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="11" fill="#00704A" />
        <circle cx="20" cy="21" r="9.2" fill="none" stroke="#fff" strokeWidth="1.25" />
        <path
          fill="#fff"
          d="M20 13.2c1.15 1.7 2.15 2.7 2.15 4.15 0 .85-.35 1.55-.9 2.15 1.25.35 2.15 1.35 2.15 2.65 0 1.65-1.45 2.9-3.4 2.9s-3.4-1.25-3.4-2.9c0-1.3.9-2.3 2.15-2.65-.55-.6-.9-1.3-.9-2.15 0-1.45 1-2.45 2.15-4.15Z"
        />
        <path fill="#00704A" d="M20 17.1c.4.65.55 1.05.55 1.5 0 .45-.25.8-.55 1.1-.3-.3-.55-.65-.55-1.1 0-.45.15-.85.55-1.5Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="fh-canva" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#00C4CC" />
          <stop offset="1" stopColor="#7B2FF7" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#fh-canva)" />
      <text x="20" y="23.5" textAnchor="middle" fontFamily="Geist, Inter, Arial, sans-serif" fontSize="8" fontWeight="700" fill="#fff">
        Canva
      </text>
    </svg>
  );
}

function FeatureVisual({ name }) {
  if (name === 'txns') {
    return (
      <div className="fh-visual fh-txns-stage">
        <div className="fh-mock fh-txns">
          <header>
            <strong>Recent transaction</strong>
            <span className="fh-viewall">View all</span>
          </header>
          {txns.slice(0, 4).map((txn) => (
            <div className="fh-txn-row" key={txn.id}>
              <span className="fh-brand">
                <MerchantIcon id={txn.id} />
              </span>
              <div>
                <b>{txn.name}</b>
                <span>{txn.meta}</span>
              </div>
              <span className="fh-amt">
                {txn.amount}
                <ChevronRight size={16} strokeWidth={2} />
              </span>
            </div>
          ))}
        </div>
        <div className="fh-callout fh-callout-alert">
          <span className="fh-badge fh-badge-green">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <circle cx="12" cy="12" r="7.5" fill="none" stroke="#fff" strokeWidth="1.7" />
              <path d="M12 8.2v4.6" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
              <circle cx="12" cy="15.8" r="0.9" fill="#fff" />
            </svg>
          </span>
          <div>
            <strong>Budgets alert</strong>
            <span>Marketing spend is at 92% of monthly.</span>
          </div>
        </div>
        <div className="fh-callout fh-callout-save">
          <span className="fh-badge fh-badge-blue">
            <PiggyBank size={18} strokeWidth={2} />
          </span>
          <div>
            <strong>Identify savings</strong>
            <span>You found $1,240 in potential savings</span>
          </div>
        </div>
      </div>
    );
  }

  if (name === 'rings') {
    return (
      <div className="fh-visual fh-budgets">
        <article className="fh-bcard design">
          <header>
            <h4>Design</h4>
            <Donut pct={18} color="#7eb6ff" />
          </header>
        </article>
        <article className="fh-bcard sales">
          <header>
            <h4>Sales</h4>
            <Donut pct={78} color="#2563eb" />
          </header>
          <div className="fh-bline">
            <span>Budget</span>
            <strong>$200k</strong>
          </div>
          <div className="fh-bline">
            <span>Spent</span>
            <strong>$4M</strong>
          </div>
          <div className="fh-bline">
            <span>Spent</span>
            <strong>$20K</strong>
          </div>
          <div className="fh-bline">
            <span>Spent</span>
            <strong>$1M</strong>
          </div>
          <div className="fh-bline">
            <span>Spent</span>
            <strong>$3M</strong>
          </div>
        </article>
        <article className="fh-bcard finance">
          <header>
            <h4>Finance</h4>
            <Donut pct={22} color="#5b9cf6" />
          </header>
          <div className="fh-bline">
            <span>Budget</span>
            <strong>$400k</strong>
          </div>
          <div className="fh-bdiv" />
          <div className="fh-spent">
            <i className="dark" />
            <span>Spent</span>
            <b>$30K</b>
          </div>
          <div className="fh-spent">
            <i className="light" />
            <span>Spent</span>
            <b>$250K</b>
          </div>
        </article>
      </div>
    );
  }

  if (name === 'invoice') {
    return (
      <div>
        <div className="fh-toast">
          <Check size={14} /> Invoice scanned successfully
        </div>
        <div className="fh-invoice">
          <span className="fh-muted">Invoice</span>
          <h4>INV-2048</h4>
          <p className="fh-muted">Acme Supplies · Due 12 Jun</p>
          <div className="fh-lines">
            <i style={{ width: '92%' }} />
            <i style={{ width: '74%' }} />
            <i style={{ width: '84%' }} />
            <i style={{ width: '48%' }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fh-visual fh-orbit-stage" aria-hidden="true">
      <div className="fh-rings">
        <span />
      </div>
      <div className="fh-core">
        <svg viewBox="0 0 32 32" width="28" height="28">
          <path fill="#111318" d="M6.1 7.1h4.15L16 13.35 21.75 7.1H25.9L18.15 16l7.75 8.9h-4.15L16 18.65 10.25 24.9H6.1L13.85 16 6.1 7.1Z" />
        </svg>
      </div>
      <div className="fh-node hex">
        <svg viewBox="0 0 36 36" width="34" height="34">
          <path d="M18 4.2 30.8 11.1v13.8L18 31.8 5.2 24.9V11.1Z" fill="#16181d" />
          <path d="M15 14.4 22.4 18 15 21.6" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="fh-node wave">
        <svg viewBox="0 0 36 36" width="34" height="34">
          <circle cx="18" cy="18" r="13" fill="#16181d" />
          <path d="M8 13.6c1.55 0 1.55-1.5 3.15-1.5S14.3 13.6 15.9 13.6s1.6-1.5 3.15-1.5 1.55 1.5 3.15 1.5 1.6-1.5 3.15-1.5" fill="none" stroke="#fff" strokeWidth="1.25" strokeLinecap="round" />
          <path d="M8 17.5c1.55 0 1.55-1.5 3.15-1.5s1.55 1.5 3.15 1.5 1.6-1.5 3.15-1.5 1.55 1.5 3.15 1.5 1.6-1.5 3.15-1.5" fill="none" stroke="#fff" strokeWidth="1.25" strokeLinecap="round" />
          <path d="M8 21.4c1.55 0 1.55-1.5 3.15-1.5s1.55 1.5 3.15 1.5 1.6-1.5 3.15-1.5 1.55 1.5 3.15 1.5 1.6-1.5 3.15-1.5" fill="none" stroke="#fff" strokeWidth="1.25" strokeLinecap="round" />
          <path d="M8 25.3c1.55 0 1.55-1.5 3.15-1.5s1.55 1.5 3.15 1.5 1.6-1.5 3.15-1.5 1.55 1.5 3.15 1.5 1.6-1.5 3.15-1.5" fill="none" stroke="#fff" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      </div>
      <div className="fh-node cube">
        <svg viewBox="0 0 36 36" width="32" height="32">
          <path d="M18 5.2 31 12.1 18 19 5 12.1Z" fill="#22262e" />
          <path d="M5 12.1 18 19v12.2L5 24.3Z" fill="#101216" />
          <path d="M31 12.1 18 19v12.2l13-6.9Z" fill="#343842" />
        </svg>
      </div>
      <div className="fh-stat hrs">
        <span className="fh-pip orange">
          <Clock size={13} strokeWidth={2.4} />
        </span>
        410 hrs saved monthly
      </div>
      <div className="fh-stat sync">
        <span className="fh-pip green">
          <Check size={14} strokeWidth={2.8} />
        </span>
        2,100 entries synced
      </div>
    </div>
  );
}

function DetailVisual({ name }) {
  if (name === 'feed') {
    const items = [
      ['Duplicate caught', 'The same invoice number arrived from email and Slack.'],
      ['Budget alert', 'Marketing spend is at 92% of the monthly limit.'],
      ['Needs review', '3 documents are waiting on an approver.'],
      ['New vendor', 'A supplier showed up that is not on the master list.'],
    ];
    return (
      <div className="fh-feed">
        {items.map(([title, body]) => (
          <article key={title}>
            <div>
              <strong>{title}</strong>
              <p>{body}</p>
            </div>
          </article>
        ))}
      </div>
    );
  }

  if (name === 'policy') {
    return (
      <div className="fh-policy">
        <h3>Rulebook</h3>
        {['Budget available', 'Approval matrix matched', 'Tax and due date checked', 'Duplicate invoice clear'].map((item) => (
          <div className="fh-checkline" key={item}>
            <Check size={16} /> {item}
          </div>
        ))}
      </div>
    );
  }

  const activity = [
    ['Document read', 'Commercial invoice classified and line items extracted.'],
    ['Coding suggested', 'Ledger and sub-ledger matched from prior postings.'],
    ['Draft created', 'Entry is waiting in the accounting system.'],
    ['Filed', 'Supporting documents stored with the shipment.'],
  ];
  return (
    <div className="fh-activity">
      {activity.map(([title, body]) => (
        <article key={title}>
          <span className="fh-ico">
            <Sparkles size={14} />
          </span>
          <div>
            <strong>{title}</strong>
            <p>{body}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

const stepVisuals = {
  '01': { src: '/images/Glowing%20App%20Integration%20Halo.png', kind: 'connect' },
  '02': { src: '/images/Glossy%20Blue%20Folder%20UI%20Illustration.png', kind: 'policies' },
  '03': { src: '/images/Collaborative%20Connection%20UI%20Mockup.png', kind: 'team' },
};

function StepVisual({ n }) {
  const visual = stepVisuals[n];
  return (
    <div className={`fh-sv fh-sv-photo is-${visual.kind}`} aria-hidden="true">
      <img src={visual.src} alt="" />
    </div>
  );
}

const visualEase = [0.16, 1, 0.3, 1];
const visualLoopMs = 4600;

const payGlass = {
  front: {
    mark: <img src="/integrations/microsoft.svg" alt="" />,
    tone: 'microsoft',
    name: 'Microsoft',
    meta: 'From email',
    value: '$1,240',
    status: 'Coded',
  },
  back: { mark: 'HC', tone: 'harbor', name: 'Harbor Co', meta: 'From email', value: '$960', status: 'Drafted' },
};

const documentGlass = {
  front: { mark: <FileText size={16} />, tone: 'harbor', name: 'Tax invoice', meta: 'INV-2048', value: 'PDF', status: 'Filed' },
  back: { mark: <Receipt size={16} />, tone: 'receipt', name: 'Receipt', meta: 'Expense claim', value: 'JPG', status: 'Linked' },
};

function GlassStackVisual({ front, back }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-12% 0px' });
  const [cycle, setCycle] = useState(0);
  const show = reduce || inView;

  useEffect(() => {
    if (reduce || !inView) return undefined;
    const id = window.setInterval(() => setCycle((current) => current + 1), visualLoopMs);
    return () => window.clearInterval(id);
  }, [reduce, inView]);

  return (
    <div className="fh-pay-stack" ref={ref} aria-hidden="true">
      <motion.article
        className="fh-pay-glass is-back"
        key={`back-${cycle}`}
        initial={reduce ? false : { opacity: 0, y: 22, x: '-50%', scale: 0.96 }}
        animate={show ? { opacity: 1, y: 0, x: '-50%', scale: 1 } : { opacity: 0, y: 22, x: '-50%', scale: 0.96 }}
        transition={{ duration: 0.55, delay: reduce ? 0 : 0.16, ease: visualEase }}
      >
        <span className={`fh-pay-logo is-${back.tone}`}>{back.mark}</span>
        <span className="fh-pay-copy">
          <b>{back.name}</b>
          <small>{back.meta}</small>
        </span>
        <span className="fh-pay-amt">
          <b>{back.value}</b>
          <small>{back.status}</small>
        </span>
      </motion.article>
      <motion.article
        className="fh-pay-glass is-front"
        key={`front-${cycle}`}
        initial={reduce ? false : { opacity: 0, y: 22, x: '-50%', scale: 0.96 }}
        animate={show ? { opacity: 1, y: 0, x: '-50%', scale: 1 } : { opacity: 0, y: 22, x: '-50%', scale: 0.96 }}
        transition={{ duration: 0.55, delay: 0, ease: visualEase }}
      >
        <span className={`fh-pay-logo is-${front.tone}`}>{front.mark}</span>
        <span className="fh-pay-copy">
          <b>{front.name}</b>
          <small>{front.meta}</small>
        </span>
        <span className="fh-pay-amt">
          <b>{front.value}</b>
          <small>{front.status}</small>
        </span>
      </motion.article>
    </div>
  );
}

function CashGlassVisual() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-12% 0px' });
  const [visible, setVisible] = useState(false);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (reduce) {
      setVisible(true);
      setPaid(true);
      return undefined;
    }
    if (!inView) {
      setVisible(false);
      setPaid(false);
      return undefined;
    }

    let cancelled = false;
    const timers = [];
    const wait = (ms) =>
      new Promise((resolve) => {
        timers.push(window.setTimeout(resolve, ms));
      });

    (async () => {
      await wait(700);
      if (cancelled) return;
      setVisible(true);
      while (!cancelled) {
        setPaid(false);
        await wait(1700);
        if (cancelled) return;
        setPaid(true);
        await wait(2900);
      }
    })();

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [reduce, inView]);

  return (
    <div className="fh-cash-stage" ref={ref} aria-hidden="true">
      <motion.article
        className={`fh-cash-glass${paid ? ' is-paid' : ''}`}
        initial={reduce ? false : { opacity: 0, y: 16, scale: 0.96 }}
        animate={visible || reduce ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
        transition={{ duration: 0.55, ease: visualEase }}
      >
        <div className="fh-cash-slip">
          <header>
            <span>Invoice</span>
            <b>INV-2048</b>
          </header>
          <p>Spectra</p>
          <div className="fh-cash-line">
            <span>Implementation</span>
            <b>$1,640</b>
          </div>
          <div className="fh-cash-line">
            <span>Support</span>
            <b>$540</b>
          </div>
          <footer>
            <span>Total due</span>
            <b>$2,180</b>
          </footer>
        </div>
        <div className="fh-cash-done">
          <span className="fh-cash-tick">
            <Check size={22} strokeWidth={2.6} />
          </span>
          <b>Successful</b>
          <small>Payment received</small>
        </div>
      </motion.article>
    </div>
  );
}

function FlagUK({ mark, ...motionProps }) {
  const id = `fh-uk-${mark}`;
  return (
    <motion.svg className="fh-flag" viewBox="0 0 60 30" aria-hidden="true" {...motionProps}>
      <defs>
        <clipPath id={id}>
          <rect width="60" height="30" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width="60" height="30" fill="#012169" />
        <path d="M0 0 L60 30 M60 0 L0 30" stroke="#fff" strokeWidth="6" />
        <path d="M0 0 L60 30 M60 0 L0 30" stroke="#C8102E" strokeWidth="3.2" />
        <path d="M30 0 V30 M0 15 H60" stroke="#fff" strokeWidth="10" />
        <path d="M30 0 V30 M0 15 H60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </motion.svg>
  );
}

function FlagEU(motionProps) {
  const stars = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
    return <circle key={i} cx={30 + Math.cos(angle) * 11} cy={20 + Math.sin(angle) * 9} r="1.35" fill="#FC0" />;
  });
  return (
    <motion.svg className="fh-flag" viewBox="0 0 60 40" aria-hidden="true" {...motionProps}>
      <rect width="60" height="40" fill="#003399" />
      {stars}
    </motion.svg>
  );
}

function FlagUS(motionProps) {
  return (
    <motion.svg className="fh-flag" viewBox="0 0 60 40" aria-hidden="true" {...motionProps}>
      <rect width="60" height="40" fill="#bf0a30" />
      {[1, 3, 5, 7, 9, 11].map((i) => (
        <rect key={i} y={(i * 40) / 13} width="60" height={40 / 13} fill="#fff" />
      ))}
      <rect width="26" height={(7 * 40) / 13} fill="#002868" />
      <circle cx="6" cy="4.2" r="0.9" fill="#fff" />
      <circle cx="12" cy="4.2" r="0.9" fill="#fff" />
      <circle cx="18" cy="4.2" r="0.9" fill="#fff" />
      <circle cx="9" cy="8" r="0.9" fill="#fff" />
      <circle cx="15" cy="8" r="0.9" fill="#fff" />
      <circle cx="6" cy="11.8" r="0.9" fill="#fff" />
      <circle cx="12" cy="11.8" r="0.9" fill="#fff" />
      <circle cx="18" cy="11.8" r="0.9" fill="#fff" />
      <circle cx="9" cy="15.6" r="0.9" fill="#fff" />
      <circle cx="15" cy="15.6" r="0.9" fill="#fff" />
    </motion.svg>
  );
}

function FlagIN(motionProps) {
  return (
    <motion.svg className="fh-flag" viewBox="0 0 60 40" aria-hidden="true" {...motionProps}>
      <rect width="60" height="13.4" fill="#FF9933" />
      <rect y="13.3" width="60" height="13.4" fill="#fff" />
      <rect y="26.6" width="60" height="13.4" fill="#138808" />
      <circle cx="30" cy="20" r="4.2" fill="none" stroke="#000080" strokeWidth="1.1" />
      <circle cx="30" cy="20" r="0.8" fill="#000080" />
    </motion.svg>
  );
}

function blurIn(reduce, delay, play) {
  if (reduce) return {};
  return {
    initial: { opacity: 0, filter: 'blur(14px)', scale: 0.94 },
    animate: play ? { opacity: 1, filter: 'blur(0px)', scale: 1 } : { opacity: 0, filter: 'blur(14px)', scale: 0.94 },
    transition: { duration: 0.75, delay: play ? delay : 0, ease: visualEase },
  };
}

const approvalRows = [
  ['Apex Studio', 'Due: 12 Sep 2026', '$2,180'],
  ['Harbor Co', 'Due: 9 Sep 2026', '$960', 'ok'],
  ['Lumen Travel', 'Due: 18 Sep 2026', '$640', 'deny'],
  ['Pixel Studio', 'Due: 21 Sep 2026', '$240'],
];

function ApprovalVisual() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-12% 0px' });
  const [cycle, setCycle] = useState(0);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (reduce) {
      setPlay(true);
      return undefined;
    }
    if (!inView) {
      setPlay(false);
      return undefined;
    }
    const start = window.setTimeout(() => setPlay(true), 380);
    const loop = window.setInterval(() => setCycle((current) => current + 1), visualLoopMs);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(loop);
    };
  }, [reduce, inView]);

  return (
    <div className="fh-approve" ref={ref} aria-hidden="true">
      {approvalRows.map(([name, due, amount, tone], index) => (
        <motion.div
          className="fh-approve-row"
          key={`${name}-${cycle}`}
          initial={reduce ? false : { opacity: 0, x: index % 2 === 0 ? -36 : 36, y: 10 }}
          animate={play || reduce ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: index % 2 === 0 ? -36 : 36, y: 10 }}
          transition={{ duration: 0.72, delay: play && !reduce ? index * 0.12 : 0, ease: visualEase }}
        >
          {tone === 'deny' ? (
            <span className="fh-act fh-act-deny">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M8.2 8.2l7.6 7.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <span>Deny</span>
            </span>
          ) : null}
          <div>
            <b>{name}</b>
            <span>{due}</span>
          </div>
          <strong>{amount}</strong>
          {tone === 'ok' ? (
            <span className="fh-act fh-act-ok">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M8.4 12.2 11 14.7 15.8 9.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Approve</span>
            </span>
          ) : null}
        </motion.div>
      ))}
    </div>
  );
}

function Chevron() {
  return (
    <svg className="fh-chev" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 6.2 8 10.4l4.5-4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CurrencyVisual() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-12% 0px' });
  const [cycle, setCycle] = useState(0);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (reduce) {
      setPlay(true);
      return undefined;
    }
    if (!inView) {
      setPlay(false);
      return undefined;
    }
    const start = window.setTimeout(() => setPlay(true), 1050);
    const loop = window.setInterval(() => setCycle((current) => current + 1), visualLoopMs);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(loop);
    };
  }, [reduce, inView]);

  return (
    <div className="fh-fx" ref={ref} aria-hidden="true">
      <div className="fh-fx-stack" key={cycle}>
        <div className="fh-fx-flags">
          <FlagUK mark="row" {...blurIn(reduce, 0, play)} />
          <FlagEU {...blurIn(reduce, 0.1, play)} />
          <FlagUS {...blurIn(reduce, 0.2, play)} />
          <FlagIN {...blurIn(reduce, 0.3, play)} />
          <motion.b {...blurIn(reduce, 0.4, play)}>+70</motion.b>
        </div>
        <div className="fh-fx-row">
          <motion.div className="fh-fx-chip" {...blurIn(reduce, 0.46, play)}>
            <FlagUK mark="gbp" />
            <b>GBP</b>
            <Chevron />
          </motion.div>
          <motion.span className="fh-fx-swap" {...blurIn(reduce, 0.54, play)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4.5 8.2h12.2M13.2 5.2l3.8 3-3.8 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M19.5 15.8H7.3M10.8 12.8l-3.8 3 3.8 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.span>
          <motion.div className="fh-fx-chip" {...blurIn(reduce, 0.62, play)}>
            <FlagUS />
            <b>USD</b>
            <Chevron />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/** Heading on the left, a sideways row of photo cards on the right. */
function IndustriesSection() {
  const trackRef = useRef(null);
  const { hash, key } = useLocation();
  const [edge, setEdge] = useState({ start: true, end: false });

  const updateEdge = () => {
    const el = trackRef.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
  };

  useEffect(() => {
    updateEdge();
    window.addEventListener('resize', updateEdge);
    return () => window.removeEventListener('resize', updateEdge);
  }, []);

  // The header menu links here as /#industry-<slug>: show the section with that card in view.
  useEffect(() => {
    const index = industries.findIndex(({ slug }) => hash === `#industry-${slug}`);
    if (index < 0) return undefined;
    const timer = window.setTimeout(() => {
      const el = trackRef.current;
      el.scrollTo({ left: el.children[index].offsetLeft });
      scrollToSection('industries');
    }, 80);
    return () => window.clearTimeout(timer);
  }, [hash, key]);

  const move = (direction) => {
    const el = trackRef.current;
    const [first, second] = el.children;
    el.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft), behavior: 'smooth' });
  };

  return (
    <section className="fh-industries" id="industries">
      <div className="fh-wrap fh-ind-layout">
        <div className="fh-ind-intro">
          <h2 className="fh-h2">Built for the way your industry works</h2>
          <p>Our clients work across technology, pharma, global trading, consulting, and distribution.</p>
        </div>
        <div className="fh-ind-main">
          <div className="fh-ind-track" ref={trackRef} onScroll={updateEdge}>
            {industries.map(({ name, client, image, focus, href }) => {
              const card = (
                <>
                  <img src={image} alt="" loading="lazy" style={{ objectPosition: focus }} />
                  <h3>{name}</h3>
                  <p>
                    {client}
                    {href ? <ChevronRight size={15} aria-hidden="true" /> : null}
                  </p>
                </>
              );
              return href ? (
                <Link className="fh-ind-card" to={href} key={name} aria-label={`${name}: read the ${client} story`}>
                  {card}
                </Link>
              ) : (
                <article className="fh-ind-card" key={name}>
                  {card}
                </article>
              );
            })}
          </div>
          <div className="fh-ind-nav">
            <button type="button" aria-label="Previous industries" disabled={edge.start} onClick={() => move(-1)}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" aria-label="More industries" disabled={edge.end} onClick={() => move(1)}>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function FuseHomePage() {
  const [storyIndex, setStoryIndex] = useState(0);
  const story = stories[storyIndex];
  const [detailPage, setDetailPage] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const showDetail = () => {
      const id = window.location.hash.replace('#', '');
      const index = details.findIndex((detail) => detail.id === id);
      if (index >= 0) setDetailPage(index);
    };
    showDetail();
    window.addEventListener('hashchange', showDetail);
    return () => window.removeEventListener('hashchange', showDetail);
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = window.setInterval(() => {
      setDetailPage((current) => (current + 1) % details.length);
    }, DETAIL_AUTO_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="fuse-page">
      <Header />
      <main className="fuse">
        <section className="fh-hero" id="hero">
          <div className="fh-wrap fh-hero-copy">
            <h1>Bookkeeping in 3 clicks</h1>
            <p className="fh-lead">
              One intelligent system that runs finance work<br />
              from capture to payment to audit.
            </p>
            <div className="fh-hero-actions">
              <Link className="fh-btn" to={`${bookDemoPath}?calendar=1`}>
                Book a demo
              </Link>
              <a className="fh-hero-savings" href={savingsOpportunityPath}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="fh-tap-ring" cx="10.7" cy="4.6" r="5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <g className="fh-tap-hand">
                    <path d="M9.2 11.2V5.4a1.5 1.5 0 0 1 3 0v5.1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />  
                    <path d="M12.2 10.6V8.7a1.5 1.5 0 0 1 3 0v2.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />  
                    <path d="M15.2 11.1V9.8a1.5 1.5 0 1 1 3 0v5.4c0 3-2.1 5.3-5.2 5.3h-.7c-2.2 0-3.7-.8-5-2.6L5.4 14.7a1.55 1.55 0 0 1 2.4-1.95L9.2 14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                  <path className="fh-tap-spark" d="M16.8 4.2 18.4 2.6M19.6 6.4h2.2M16.6 8.6l1.5 1.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
                Find your saving opportunities
              </a>
            </div>
            <div className="fh-hero-integrations">
              <span>Integrated with</span>
              <ul>
                {heroIntegrations.map(([name, src, imgClass]) => (
                  <li key={name}>
                    <img className={imgClass} src={src} alt={name} title={name} />
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    className="fh-hero-more"
                    aria-label={`See ${moreIntegrations.length} more integrations`}
                    onClick={() => scrollToSection('integrations')}
                  >
                    +{moreIntegrations.length} more
                  </button>
                </li>
              </ul>
            </div>
          </div>
          <HeroProductStage />
        </section>

        <section className="fh-proof" aria-labelledby="clients-heading">
          <div className="fh-wrap">
            <h2 className="fh-proof-title" id="clients-heading">Our clients</h2>
            <div className="fh-marquee">
              <div className="fh-track">
                {Array.from({ length: CLIENT_REPEATS }, (_, copy) =>
                  clients.map(({ name, logo, showName, imgClass }) => (
                    <span className="fh-logo" key={`${name}-${copy}`} aria-hidden={copy > 0 || undefined}>
                      <img className={imgClass} src={logo} alt={showName ? '' : name} />
                      {showName && name}
                    </span>
                  )),
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="fh-features" id="product">
          <div className="fh-wrap">
            <p className="fh-kicker fh-center">Everything your finance team needs</p>
            <h2 className="fh-h2 fh-center">One platform. Every financial workflow.</h2>
            <p className="fh-lead">One system for invoices, expenses, approvals, and the books. Built for teams who are tired of re-keying.</p>
            <div className="fh-pcards">
              {features.map((feature) => (
                <article className="fh-pcard" id={feature.id} key={feature.id}>
                  <div className="fh-pcard-media">
                    {feature.image ? (
                      <motion.img
                        src={feature.image}
                        alt={feature.imageAlt}
                        initial={reduceMotion ? false : { opacity: 0, filter: 'blur(12px)', scale: 1.04 }}
                        whileInView={reduceMotion ? undefined : { opacity: 1, filter: 'blur(0px)', scale: 1 }}
                        viewport={{ once: true, margin: '-10% 0px' }}
                        transition={{ duration: 0.8, delay: feature.id === 'invoice-to-cash' ? 0.7 : 0, ease: visualEase }}
                      />
                    ) : null}
                    {feature.id === 'invoice-to-pay' ? <GlassStackVisual {...payGlass} /> : null}
                    {feature.id === 'document-management' ? <GlassStackVisual {...documentGlass} /> : null}
                    {feature.id === 'invoice-to-cash' ? <CashGlassVisual /> : null}
                    {feature.visual === 'approval' ? <ApprovalVisual /> : null}
                    {feature.visual === 'fx' ? <CurrencyVisual /> : null}
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.body}</p>
                  <Link className="fh-pcard-cta" to={`${bookDemoPath}?calendar=1`}>
                    Learn more
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="fh-details">
          <div className="fh-wrap">
            <div className="fh-detail-viewport">
              <div className="fh-detail-track" style={{ transform: `translateX(-${detailPage * 100}%)` }}>
                {details.map((detail) => (
                  <article className="fh-mcard fh-detail" id={detail.id} key={detail.title}>
                    <div>
                      <p className="fh-kicker">{detail.kicker}</p>
                      <h2 className="fh-h2">{detail.title}</h2>
                      <p className="fh-lead">{detail.body}</p>
                      <ul>
                        {detail.points.map((point) => (
                          <li key={point}>
                            <Check size={16} />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className={`fh-detail-stage is-${detail.tone}`}>
                      <div className="fh-detail-phone" aria-hidden="true">
                        <div className="fh-detail-screen">
                          <img src={detail.screen} alt="" />
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <div className="fh-detail-dots" role="tablist" aria-label="Product details">
              {details.map((detail, index) => (
                <button
                  key={detail.title}
                  type="button"
                  role="tab"
                  aria-selected={index === detailPage}
                  aria-label={detail.kicker}
                  className={index === detailPage ? 'is-on' : ''}
                  onClick={() => setDetailPage(index)}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="fh-metrics" aria-label="Results">
          <div className="fh-wrap fh-metrics-layout">
            <p className="fh-metrics-intro">
              Ledgerline runs finance work from capture to payment to audit. This is a snapshot of how it performs.
            </p>
            <div className="fh-metrics-grid">
              {metrics.map(([value, label]) => (
                <article key={label}>
                  <strong>{value}</strong>
                  <p>{label}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <IndustriesSection />

        <section className="fh-videos" id="demos" aria-label="Interactive demo">
          <div className="fh-wrap">
            <div className="fh-videos-head">
              <div>
                <p className="fh-kicker">Interactive demo</p>
                <h2 className="fh-h2">See the workflows in a few minutes</h2>
              </div>
              <Link className="fh-btn fh-videos-tour" to={tourPath}>
                Take a tour
              </Link>
            </div>
            <div className="fh-video-row">
              {homeDemos.map((demo) => (
                <VideoCard
                  key={demo.slug}
                  title={demo.title}
                  info={demo.info}
                  image={demo.image}
                  alt={demo.alt}
                  playSize={14}
                  href={demo.href}
                />
              ))}
              <figure className="fh-video-quote">
                <blockquote>
                  “The quarterly review that used to take six to seven hours now takes about one hour. Consultancy fees for the work dropped by half.”
                </blockquote>
                <figcaption>
                  <strong>Pactify</strong>
                  <span>Accounting consultancy · Invoice to Pay</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="fh-band" id="integrations">
          <div className="fh-wrap fh-int">
            <div className="fh-int-copy">
              <p className="fh-kicker">Integrations</p>
              <h2 className="fh-h2">Seamless integrations for your financial workflow</h2>
              <p className="fh-lead">
                Sync payments, banking, and accounting tools to automate your workflow and keep your financial data accurate and up to date.
              </p>
              <a className="fh-int-btn" href="#integrations">
                See all integrations
              </a>
            </div>
            <div className="fh-int-board" aria-label="Integration logos">
              {logos.map(([name, src, imgClass]) => (
                <div className="fh-int-cell" key={name}>
                  <img className={imgClass} src={src} alt={name} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="fh-band fh-sec-section" id="security">
          <div className="fh-wrap">
            <div className="fh-sec-card">
              <div className="fh-sec-copy">
                <p className="fh-kicker">Security &amp; Compliance</p>
                <h2 className="fh-h2">Built to the standard your CFO demands</h2>
                <Link className="fh-sec-doc" to={resourcesPath}>
                  Read our full security documentation <ChevronRight size={14} />
                </Link>
              </div>
              <motion.div
                className="fh-security"
                variants={securityList}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-12% 0px' }}
              >
                {securityPoints.map((point) => (
                  <motion.article key={point.title} variants={securityItem}>
                    <span className="fh-sec-num">{point.n}</span>
                    <div>
                      <h3>{point.title}</h3>
                      <p>{point.line}</p>
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        <section className="fh-band" id="how-it-works">
          <div className="fh-wrap">
            <p className="fh-kicker">How it works</p>
            <h2 className="fh-h2">Up and running in three steps</h2>
            <p className="fh-lead">
              Most teams start with a short onboarding call. The first documents can move the same day. The team behind it is founder-led: IITians, Chartered Accountants, and process-automation people in the USA, Australia, Singapore, and India.
            </p>
            <div className="fh-steps">
              {steps.map(([n, title, body]) => (
                <article className="fh-step" key={n}>
                  <em>{n}</em>
                  <StepVisual n={n} />
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="fh-band" id="customer-stories">
          <div className="fh-wrap">
            <div className="fh-stories-head">
              <div>
                <p className="fh-kicker">Customer stories</p>
                <h2 className="fh-h2">Finance teams that stopped <span className="fh-nowrap">re-keying</span></h2>
              </div>
              <Link className="fh-story-all" to={story.href}>
                Read all customer stories
              </Link>
            </div>
            <article className="fh-story-stage" style={{ backgroundImage: `url(${story.image})` }}>
              <p className="fh-story-brand">{story.company}</p>
              <div className="fh-story-copy">
                <p className="fh-story-result">{story.result}</p>
                <blockquote>“{story.quote}”</blockquote>
                <Link className="fh-story-read" to={story.href}>
                  Read stories <ChevronRight size={16} />
                </Link>
              </div>
              <div className="fh-story-dots" role="tablist" aria-label="Customer stories">
                {stories.map((item, index) => (
                  <button
                    key={item.href}
                    type="button"
                    role="tab"
                    aria-selected={index === storyIndex}
                    aria-label={item.company}
                    className={index === storyIndex ? 'is-on' : ''}
                    onClick={() => setStoryIndex(index)}
                  />
                ))}
              </div>
            </article>
          </div>
        </section>

        <TeamSection />

        <section className="fh-pricing" id="pricing">
          <div className="fh-wrap">
            <p className="fh-kicker fh-center">Pricing</p>
            <h2 className="fh-h2 fh-center">Start with a trial. Scale as you grow.</h2>
            <p className="fh-lead">Transparent monthly pricing. A 14-day trial on the business plans.</p>
            <div className="fh-price-grid">
              {plans.map((plan, index) => {
                const PlanIcon = [Sparkles, BarChart3, ShieldCheck][index] || Sparkles;
                return (
                  <article className={`fh-price${plan.popular ? ' is-pop' : ''}`} key={plan.name}>
                    {plan.popular ? <span className="badge">Most popular</span> : null}
                    <div className="fh-price-head">
                      <div className="fh-price-title">
                        <span className={`fh-price-icon t${index}`}>
                          <PlanIcon size={16} />
                        </span>
                        <h3>{plan.name}</h3>
                      </div>
                      <p className="desc">{plan.desc}</p>
                    </div>
                    <div className="fh-price-body">
                      <p className="amt">
                        {plan.price}
                        {plan.suffix ? <small>{plan.suffix}</small> : null}
                      </p>
                      <ul>
                        {plan.features.map((feature) =>
                          feature === DATA_RESIDENCY ? (
                            <li key={feature}>
                              <Database className="fh-rainbow-icon" size={16} stroke={`url(#rainbow-${index})`} strokeWidth={2.4} aria-hidden="true">
                                <defs>
                                  <linearGradient id={`rainbow-${index}`} gradientUnits="userSpaceOnUse" x1="3" y1="2" x2="21" y2="22">
                                    <stop offset="0" stopColor="#ff3b3b" />
                                    <stop offset="0.2" stopColor="#ff9500" />
                                    <stop offset="0.4" stopColor="#f2c500" />
                                    <stop offset="0.6" stopColor="#22b455" />
                                    <stop offset="0.8" stopColor="#1787ff" />
                                    <stop offset="1" stopColor="#9b3df5" />
                                  </linearGradient>
                                </defs>
                              </Database>
                              {feature}
                            </li>
                          ) : (
                            <li key={feature}>
                              <Check size={14} /> {feature}
                            </li>
                          ),
                        )}
                      </ul>
                      <a className="fh-btn-ghost" href={plan.href} {...(plan.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                        {plan.cta}
                      </a>
                      {plan.email ? (
                        <a className="fh-mail" href={`mailto:${plan.email}`}>
                          {plan.email}
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="fh-cta-section">
          <div className="fh-wrap">
            <div className="fh-cta">
              <h2 className="fh-h2">See it run on your own invoices.</h2>
              <p className="fh-lead">
                Book a 20-minute call. We run your volume through the model and give you a written implementation plan.
              </p>
              <Link className="fh-btn fh-cta-btn" to={`${bookDemoPath}?calendar=1`}>
                Book a demo
              </Link>
            </div>
          </div>
        </section>

        <footer className="fh-foot">
          <div className="fh-wrap">
            <div className="fh-foot-grid">
              <div>
                <Logo className="h-8 w-auto" />
                <p>The finance workflow that captures a document, checks it, and drafts the ledger entry.</p>
              </div>
              <div>
                <h4>Products</h4>
                {productNav.map((item) => (
                  <Link key={item.slug} to={{ pathname: '/', hash: item.slug === 'document-approval' ? 'controls' : item.slug }}>
                    {item.label}
                  </Link>
                ))}
                <Link to="/#pricing">Pricing</Link>
              </div>
              <div>
                <h4>Company</h4>
                <Link to="/#customer-stories">Customer stories</Link>
                <Link to={resourcesPath}>Resources</Link>
                <Link to={videosPath}>Videos</Link>
                <Link to={`${bookDemoPath}?calendar=1`}>Book a demo</Link>
                <a href="https://highvolt.tech" target="_blank" rel="noopener noreferrer">
                  High Volt
                </a>
                <a href={externalLinks.signin}>Sign in</a>
              </div>
              <div>
                <h4>Offices</h4>
                <a href="mailto:sales@highvolt.tech">sales@highvolt.tech</a>
                <p>USA · Australia · Singapore · India</p>
              </div>
            </div>
            <div className="fh-foot-base">
              <span>© {new Date().getFullYear()} High Volt Analytics. All rights reserved.</span>
              <div className="fh-badges">
                <span>Secured by Microsoft</span>
                <span>Data residency in your country</span>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
