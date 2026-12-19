import { useEffect, useRef, useState, Fragment } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  MousePointerClick,
  Camera,
  ClipboardCheck,
  Wallet,
  ChevronRight,
  Zap,
  Check,
} from 'lucide-react';
import Header from '../components/layout/Header';
import SiteFooter from '../components/layout/SiteFooter';
import GradientCard from '../components/ui/GradientCard';
import HowVisual from '../components/ui/HowVisuals';
import { WorldMap } from '../components/ui/WorldMap';
import IntegrationsSection from '../components/sections/IntegrationsSection';
import { bookDemoPath, externalLinks, productNav } from '../data/navigation';
import { pactifyCaseStudy } from '../data/pactifyCaseStudy';
import { spectraCaseStudy } from '../data/spectraCaseStudy';
import '../qll.css';

const pricingPlans = [
  {
    name: 'Small Business',
    badge: '14 days free trial',
    trial: true,
    price: 'US$100',
    priceSuffix: '/ month',
    cta: 'Sign Up Here',
    href: externalLinks.getStarted,
    external: true,
    features: [
      '10 page documents included',
      '2 hr onboarding & setup call',
      'Additional page: US$0.30',
      'Secured by Microsoft',
      'Data residency in your country',
    ],
  },
  {
    name: 'Medium Business',
    badge: '14 days free trial',
    trial: true,
    popular: true,
    featured: true,
    price: 'US$150',
    priceSuffix: '/ month',
    cta: 'Sign Up Here',
    href: externalLinks.getStarted,
    external: true,
    features: [
      '25 page documents included',
      '6 hr onboarding & setup call',
      'Additional page: US$0.25',
      'Secured by Microsoft',
      'Data residency in your country',
    ],
  },
  {
    name: 'Enterprise Customer',
    badge: 'Custom pricing',
    price: 'Contact Sales',
    cta: 'Contact Sales',
    href: 'mailto:sales@highvolt.tech',
    email: 'sales@highvolt.tech',
    features: [
      'Tailored onboarding & implementation',
      'Volume-based pricing',
      'Dedicated support',
      'Secured by Microsoft',
      'Data residency in your country',
    ],
  },
];

function PricingCard({ plan }) {
  return (
    <article
      className={`qll-price-card${plan.featured ? ' qll-price-card--featured' : ''}${plan.popular ? ' qll-price-card--popular' : ''}`}
      data-share={plan.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
      data-share-label={plan.name}
    >
      {plan.popular ? <p className="qll-price-popular">Most Popular</p> : null}
      <div className="qll-price-top">
        <h3>{plan.name}</h3>
        <span className={`qll-price-badge${plan.trial ? ' qll-price-badge--trial' : ' qll-price-badge--custom'}`}>{plan.badge}</span>
      </div>

      <div className="qll-price-amount">
        <span className={`qll-price-figure${plan.priceSuffix ? '' : ' qll-price-figure--words'}`}>{plan.price}</span>
        {plan.priceSuffix ? <span className="qll-price-suffix">{plan.priceSuffix}</span> : null}
      </div>

      <div className="qll-price-rule" />

      <ul>
        {plan.features.map((feature) => (
          <li key={feature}>
            <span className="qll-price-check" aria-hidden="true">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <a
        className={`qll-price-cta ${plan.featured ? 'qll-price-cta--solid' : ''}`}
        href={plan.href}
        {...(plan.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {plan.cta}
      </a>
      {plan.email ? (
        <a className="qll-price-signin" href={`mailto:${plan.email}`}>
          {plan.email}
        </a>
      ) : null}
    </article>
  );
}

const YOUTUBE_EMBED =
  'https://www.youtube-nocookie.com/embed/SElwFjDrqLI?autoplay=1&rel=0&modestbranding=1';
const INVOICE_DEMO_URL =
  'https://app.trupeer.ai/view/g747RfGIx/email-to-payment-invoice-automation';
const DOCUMENT_APPROVAL_DEMO_URL =
  'https://app.trupeer.ai/view/LpR8NSQWD/duplicate-invoice-and-expense-budget-controls';
const TEAM_DEMO_URL =
  'https://app.trupeer.ai/view/hqRFhhlkK/employee-expense-reimbursement-workflow';
const BANK_DEMO_URL =
  'https://app.trupeer.ai/view/BbgCgp3XZ/bank-statements-to-financial-reports';
const APPROVAL_DEMO_URL =
  'https://app.trupeer.ai/view/sZrNVLsaC/invoice-to-cash-reconciliation';

const howFlows = [
  {
    title: 'Invoice to Pay',
    subtitle: 'Simple. Automated. Controlled.',
    stages: [
      {
        name: '1. Capture & Understand',
        tone: 'blue',
        steps: [
          {
            n: '1',
            title: 'Capture Invoices',
            desc: 'Invoices arrive from WhatsApp, Viber, email, app, or Slack.',
            visual: 'capture',
          },
          {
            n: '2',
            title: 'Analyse Document',
            desc: 'AI reads each file and analyses the document instantly.',
            visual: 'analyse',
          },
          {
            n: '3',
            title: 'Classify Type',
            desc: 'Identifies invoice, receipt, statement, or supporting file.',
            visual: 'classify',
          },
          {
            n: '4',
            title: 'Extract & Attach',
            desc: 'Extracts key details and links supporting documents automatically.',
            visual: 'extract',
          },
        ],
      },
      {
        name: '2. Check, Post & Store',
        tone: 'teal',
        steps: [
          {
            n: '5',
            title: 'Apply Rules',
            desc: 'Finds the right rulebook or policy for the document.',
            visual: 'rules',
          },
          {
            n: '6',
            title: 'Check Budget & Approval',
            desc: 'Checks budget, advance, and approval matrix.',
            visual: 'budget',
          },
          {
            n: '7',
            title: 'Suggest Coding',
            desc: 'Suggests description, ledger, and sub-ledger mapping.',
            visual: 'coding',
          },
          {
            n: '8',
            title: 'Validate & Create Entry',
            desc: 'Checks invoice number, due date, and tax, then creates the entry.',
            visual: 'validate',
          },
          {
            n: '9',
            title: 'Sync to Accounting',
            desc: 'Syncs to the accounting system and keeps it in draft stage.',
            visual: 'sync',
          },
          {
            n: '10',
            title: 'Archive & Store',
            desc: 'Auto-attaches supporting documents and stores everything in the right folder.',
            visual: 'archive',
          },
        ],
      },
    ],
  },
  {
    title: 'Invoice to Cash',
    subtitle: 'Bill. Collect. Reconcile.',
    stages: [
      {
        name: '1. Capture & Bill',
        tone: 'blue',
        steps: [
          {
            n: '1',
            title: 'Capture Billing Docs',
            desc: 'Invoices, contracts, and delivery notes arrive from email, WhatsApp, or Slack.',
            visual: 'capture',
          },
          {
            n: '2',
            title: 'Analyse Document',
            desc: 'AI reads the file and pulls the customer, amount, tax, and due date.',
            visual: 'analyse',
          },
          {
            n: '3',
            title: 'Match the Customer',
            desc: 'Links the document to the right customer, order, or contract.',
            visual: 'classify',
          },
          {
            n: '4',
            title: 'Raise the Receivable',
            desc: 'Creates the invoice and the accounting entry, ready to send.',
            visual: 'extract',
          },
        ],
      },
      {
        name: '2. Collect & Post',
        tone: 'teal',
        steps: [
          {
            n: '5',
            title: 'Send for Collection',
            desc: 'The invoice goes out and the balance is tracked until it is paid.',
            visual: 'rules',
          },
          {
            n: '6',
            title: 'Record the Payment',
            desc: 'Incoming payment is matched to the open invoice.',
            visual: 'payment',
          },
          {
            n: '7',
            title: 'Sync to Accounting',
            desc: 'The receipt and the cleared invoice post to the accounting system.',
            visual: 'sync',
          },
          {
            n: '8',
            title: 'Archive & Store',
            desc: 'The invoice, proof of delivery, and receipt are filed together.',
            visual: 'archive',
          },
        ],
      },
    ],
  },
  {
    title: 'Team Expenses Mgt',
    subtitle: 'Simple. Automated. Fast.',
    foot: 'All in 2 seconds — from request to payment, fully automated.',
    stages: [
      {
        name: '1. Advance Request',
        tone: 'blue',
        steps: [
          {
            n: '1',
            title: 'Raise Request',
            desc: 'Field staff, sales or any team raises an advance request.',
            visual: 'raise',
          },
          {
            n: '2',
            title: 'Supervisor Approval',
            desc: 'Routed to supervisor for authorization.',
            visual: 'supervisor',
          },
          {
            n: '3',
            title: 'Finance Approval',
            desc: 'Routed to finance for approval.',
            visual: 'finance',
          },
          {
            n: '4',
            title: 'Funds Credited',
            desc: 'Funds credited to staff account in 1 minute.',
            visual: 'funds',
          },
        ],
      },
      {
        name: '2. Expense Claim',
        tone: 'teal',
        steps: [
          {
            n: '1',
            title: 'Upload Invoice',
            desc: 'Team takes a photo of the invoice and uploads it.',
            visual: 'upload',
          },
          {
            n: '2',
            title: 'Automated Checks',
            desc: 'System checks against advance, budget, and policy.',
            visual: 'checks',
          },
          {
            n: '3',
            title: 'Routed for Approval',
            desc: 'Routed based on the approval matrix.',
            visual: 'routed',
          },
          {
            n: '4',
            title: 'Payment Released',
            desc: 'Approved amount is released.',
            visual: 'payment',
          },
        ],
      },
    ],
  },
];

const mobileHighlights = [
  { label: 'Three taps maximum', Icon: MousePointerClick },
  { label: 'Snap and submit', Icon: Camera },
  { label: 'Approvals with full context', Icon: ClipboardCheck },
  { label: 'Budget and advances in hand', Icon: Wallet },
];

function HowStep({ n, title, desc, visual }) {
  return (
    <li className="how-step" data-share={title.toLowerCase().replace(/[^a-z0-9]+/g, '-')} data-share-label={title}>
      <HowVisual name={visual} />
      <p className="how-step-title">
        {n}. {title}
      </p>
      <p className="how-step-desc">{desc}</p>
    </li>
  );
}

const industryCards = [
  {
    tone: 'teal',
    badgeText: 'Case study',
    industry: spectraCaseStudy.sector,
    badgeColor: '#5EEAD4',
    title: 'Spectra',
    description:
      'Export and import across countries. Scattered trade documents become an audit-ready ledger posting.',
    ctaText: 'Read the story',
    href: '/industries/spectra',
    imageUrl: '/qll/industries/spectra-hero.jpg',
  },
  {
    tone: 'violet',
    badgeText: 'Case study',
    industry: pactifyCaseStudy.sector,
    badgeColor: '#C4B5FD',
    title: 'Pactify',
    description:
      'A quarterly BAS review that used to take six to seven hours now finishes in one, with consultancy fees cut in half.',
    ctaText: 'Read the story',
    href: '/industries/pactify',
    imageUrl: '/qll/industries/accounting.png',
  },
];

const presenceMapDots = [
  {
    start: { lat: 1.2868, lng: 103.8545, label: 'Singapore', side: 'singapore' },
    end: { lat: 39.1582, lng: -75.5244, label: 'USA', side: 'usa' },
  },
  {
    start: { lat: 1.2868, lng: 103.8545 },
    end: { lat: -33.7766, lng: 151.1226, label: 'Australia', side: 'australia' },
  },
  {
    start: { lat: 1.2868, lng: 103.8545 },
    end: { lat: 20.5937, lng: 78.9629, label: 'India', side: 'left-above' },
  },
  {
    start: { lat: 1.2868, lng: 103.8545 },
    end: { lat: 16.8409, lng: 96.1735, label: 'Myanmar', side: 'myanmar' },
  },
  {
    start: { lat: 1.2868, lng: 103.8545 },
    end: { lat: 51.0447, lng: -114.0719, label: 'Canada', side: 'canada' },
  },
  {
    start: { lat: 1.2868, lng: 103.8545 },
    end: { lat: 25.2048, lng: 55.2708, label: 'Dubai', side: 'dubai' },
  },
];

const presenceOffices = [
  {
    city: 'USA',
    color: 'bg-[#2FD4B5]',
    name: 'High Volt Analytics L.L.C.',
    addr: '8 The Green STE B, Dover, DE 19901',
    contact: ['+1 585 361 5008', 'sales@highvolt.tech'],
  },
  {
    city: 'Australia',
    color: 'bg-[#2FD4B5]',
    name: 'High Volt Analytics Pty Ltd',
    addr: '80 Waterloo, Macquarie Park, NSW 2113',
    contact: ['+61 410 503 579', 'sales@highvolt.tech'],
  },
  {
    city: 'Singapore',
    color: 'bg-[#2FD4B5]',
    name: 'High Volt Analytics Pte Ltd',
    addr: '68 Circular Road, #02-01, Singapore (049422)',
    contact: ['sales@highvolt.tech'],
  },
  {
    city: 'India',
    color: 'bg-[#2FD4B5]',
    name: 'High Volt Analytics',
    addr: 'O-HUB, Infocity Road, Bhubaneswar, Odisha 751024',
    contact: ['sales@highvolt.tech'],
  },
];

export default function QuantumLedgerLinkPage() {
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [searchParams] = useSearchParams();
  const [howTab, setHowTab] = useState(0);
  const productSlug = searchParams.get('product');

  useEffect(() => {
    const product = productNav.find((item) => item.slug === productSlug);
    if (product) setHowTab(product.tab);
  }, [productSlug]);
  const rootRef = useRef(null);

  useEffect(() => {
    document.body.classList.add('qll-page');
    return () => document.body.classList.remove('qll-page');
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = rootRef.current;
    if (!root) return;

    const revealables = root.querySelectorAll('.r');
    if (reduce || !('IntersectionObserver' in window)) {
      document.body.classList.add('no-motion');
      revealables.forEach((el) => el.classList.add('in'));
      return undefined;
    }

    const ro = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            ro.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    revealables.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 6, 4) * 45}ms`;
      ro.observe(el);
    });

    return () => ro.disconnect();
  }, []);

  return (
    <div className="qll-site" ref={rootRef}>
      <a className="skip" href="#hero">
        Skip to content
      </a>

      <Header />

      <main>
        <section className="s dark hero" id="hero">
          <div className="grid-bg" aria-hidden="true" />
          <div className="glow" aria-hidden="true" />
          <div className="wrap">
            <div className="hero-copy" data-share="hero" data-share-label="Bookkeeping in 3 Clicks">
              <span className="hero-mark" aria-hidden="true" />
              <p className="hero-tabs r">
                <Link to="/interactive-tour?demo=invoice-to-pay">Invoice to pay</Link>
                <span className="hero-tab-dot" aria-hidden="true">·</span>
                <Link to="/interactive-tour?demo=invoice-to-cash">Invoice to cash</Link>
                <span className="hero-tab-dot" aria-hidden="true">·</span>
                <Link to="/interactive-tour?demo=employee-expense-claim">Team expenses mgt</Link>
                <span className="hero-tab-dot" aria-hidden="true">·</span>
                <Link to="/interactive-tour?demo=document-mgt">Document mgt</Link>
              </p>
              <h1 className="h1 r">
                Bookkeeping in 3 Clicks.
              </h1>
              <div className="hero-lines">
                <p className="hero-solution r">
                  <span className="solution-cta-wrap">
                    <a className="solution-cta" href="/opportunity-calculator/index.html">
                      <span>
                        <svg className="solution-cta__click" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M9.2 11.2V5.4a1.5 1.5 0 0 1 3 0v5.1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                          <path d="M12.2 10.6V8.7a1.5 1.5 0 0 1 3 0v2.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                          <path d="M15.2 11.1V9.8a1.5 1.5 0 1 1 3 0v5.4c0 3-2.1 5.3-5.2 5.3h-.7c-2.2 0-3.7-.8-5-2.6L5.4 14.7a1.55 1.55 0 0 1 2.4-1.95L9.2 14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M16.8 4.2 18.4 2.6M19.6 6.4h2.2M16.6 8.6l1.5 1.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                        </svg>
                        Find your saving opportunities
                      </span>
                    </a>
                  </span>
                </p>
              </div>
              <div className="actions r in">
                <Link
                  className="btn btn-primary"
                  to={`${bookDemoPath}?calendar=1`}
                  style={{ background: '#2FD4B5', color: '#04161C' }}
                >
                  Book a demo
                </Link>
                <a
                  className="btn btn-ghost"
                  href={externalLinks.getStarted}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Get started
                </a>
              </div>
            </div>

            <div className="hero-video" id="video" data-share="video" data-share-label="Product video">
              <div className="video r" id="videoWrap">
                {videoPlaying ? (
                  <iframe
                    src={YOUTUBE_EMBED}
                    title="Quantum Ledgerline — the whole product in two minutes"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <button
                    className="video-btn"
                    type="button"
                    aria-label="Play the Quantum Ledgerline product video"
                    onClick={() => setVideoPlaying(true)}
                  >
                    <img
                      src="/qll/video-poster.jpg"
                      alt="A finance team member working at a desk with Quantum Ledgerline open on a laptop."
                      width="1280"
                      height="720"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="play" aria-hidden="true">
                      <svg viewBox="0 0 64 64" fill="none">
                        <circle cx="32" cy="32" r="31.25" stroke="#fff" strokeWidth="1.5" />
                        <path d="M26 22.5 43 32l-17 9.5V22.5Z" fill="#fff" />
                      </svg>
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="s dark industry-strip" id="industries" aria-label="Industries">
          <div className="wrap">
            <h3 className="blabel industry-heading r">Industries</h3>
            <div className="industry-grid r">
              {industryCards.map((card) => (
                <GradientCard key={card.href} {...card} />
              ))}
            </div>
          </div>
        </section>

        <IntegrationsSection />

        <section className="s dark" id="product">
          <div className="wrap">
            <p className="eyebrow r">Product</p>
            <h2 className="h2 wide r">Simple. Automated. Controlled.</h2>

            <div className="how-tabs r" role="tablist" aria-label="Product">
              {howFlows.map((flow, index) => (
                <Fragment key={flow.title}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={howTab === index}
                    className={`how-tab${howTab === index ? ' is-active' : ''}`}
                    onClick={() => setHowTab(index)}
                  >
                    {flow.title}
                  </button>
                  {flow.title === 'Team Expenses Mgt' ? (
                    <>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={howTab === 'document'}
                        className={`how-tab${howTab === 'document' ? ' is-active' : ''}`}
                        onClick={() => setHowTab('document')}
                      >
                        Document Approval
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={howTab === 'bank'}
                        className={`how-tab${howTab === 'bank' ? ' is-active' : ''}`}
                        onClick={() => setHowTab('bank')}
                      >
                        Bank to Books
                      </button>
                    </>
                  ) : null}
                </Fragment>
              ))}
            </div>

            {howFlows.map((flow, index) => {
              const howVideo = {
                'Invoice to Pay': {
                  href: INVOICE_DEMO_URL,
                  label: 'Play the invoice to pay demo',
                  thumb: '/images/01_LedgerLine---See-LedgerLine-in-Action.png',
                  alt: 'See LedgerLine in action',
                },
                'Invoice to Cash': {
                  href: APPROVAL_DEMO_URL,
                  label: 'Play the invoice to cash demo',
                  thumb: '/images/02_LedgerLine---Invoice-to-Cash.png',
                  alt: 'Invoice-to-cash, automated',
                },
                'Team Expenses Mgt': {
                  href: TEAM_DEMO_URL,
                  label: 'Play the team expenses demo',
                  thumb: '/images/03_Team-Expenses,-End-to-End.png',
                  alt: 'Team expenses, end to end',
                },
              }[flow.title];

              if (howVideo) {
                return (
                <div
                  key={flow.title}
                  className="video how-tab-video r"
                  role="tabpanel"
                  hidden={howTab !== index}
                  data-share={flow.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                  data-share-label={flow.title}
                >
                  <a
                    className="video-btn"
                    href={howVideo.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={howVideo.label}
                  >
                    <img
                      src={howVideo.thumb}
                      alt={howVideo.alt}
                      width="1280"
                      height="720"
                    />
                    <span className="play" aria-hidden="true">
                      <svg viewBox="0 0 64 64" fill="none">
                        <circle cx="32" cy="32" r="31.25" stroke="#fff" strokeWidth="1.5" />
                        <path d="M26 22.5 43 32l-17 9.5V22.5Z" fill="#fff" />
                      </svg>
                    </span>
                  </a>
                </div>
                );
              }

              return (
              <article
                key={flow.title}
                className="how-board r"
                role="tabpanel"
                hidden={howTab !== index}
                data-share={flow.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                data-share-label={`${flow.title} how it works`}
              >
                <header className="how-board-head">
                  <h3>{flow.title} – How It Works</h3>
                  <p>{flow.subtitle}</p>
                </header>

                {flow.stages.map((stage) => (
                  <div key={stage.name} className={`how-stage how-stage--${stage.tone}`}>
                    <p className="how-stage-label">{stage.name}</p>
                    <ol className={`how-flow how-flow--${stage.steps.length}`}>
                      {stage.steps.map((step, stepIndex) => (
                        <Fragment key={step.title}>
                          {stepIndex > 0 ? (
                            <li className="how-flow-arrow" aria-hidden="true">
                              <ChevronRight strokeWidth={2} />
                            </li>
                          ) : null}
                          <HowStep {...step} />
                        </Fragment>
                      ))}
                    </ol>
                  </div>
                ))}

                {flow.foot ? (
                  <p className="how-board-foot">
                    <Zap className="how-board-foot-icon" strokeWidth={2} aria-hidden="true" />
                    {flow.foot}
                  </p>
                ) : null}
              </article>
              );
            })}

            <div
              className="video how-tab-video r"
              role="tabpanel"
              hidden={howTab !== 'document'}
              data-share="document-approval"
              data-share-label="Document Approval"
            >
              <a
                className="video-btn"
                href={DOCUMENT_APPROVAL_DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Play the document approval demo"
              >
                <img
                  src="/images/04_LedgerLine-Duplicate-Invoice.png"
                  alt="Stop duplicate invoices"
                  width="1280"
                  height="720"
                />
                <span className="play" aria-hidden="true">
                  <svg viewBox="0 0 64 64" fill="none">
                    <circle cx="32" cy="32" r="31.25" stroke="#fff" strokeWidth="1.5" />
                    <path d="M26 22.5 43 32l-17 9.5V22.5Z" fill="#fff" />
                  </svg>
                </span>
              </a>
            </div>

            <div
              className="video how-tab-video r"
              role="tabpanel"
              hidden={howTab !== 'bank'}
              data-share="bank-to-books"
              data-share-label="Bank to Books"
            >
              <a
                className="video-btn"
                href={BANK_DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Play the bank to books demo"
              >
                <img
                  src="/images/05_Bank-Transactions-to-Financials-in-Minutes.png"
                  alt="Bank transactions to financials in minutes"
                  width="1280"
                  height="720"
                />
                <span className="play" aria-hidden="true">
                  <svg viewBox="0 0 64 64" fill="none">
                    <circle cx="32" cy="32" r="31.25" stroke="#fff" strokeWidth="1.5" />
                    <path d="M26 22.5 43 32l-17 9.5V22.5Z" fill="#fff" />
                  </svg>
                </span>
              </a>
            </div>
          </div>
        </section>

        <section className="s paper" id="mobile">
          <div className="wrap">
            <p className="eyebrow r">Mobile</p>
            <h2 className="h2 r">Approve from your pocket. Capture from the field.</h2>
            <div className="phones r">
              <figure className="phone" data-share="mobile-home" data-share-label="Your quarter, at a glance">
                <div className="frame">
                  <img
                    src="/qll/app-home.png"
                    alt="Quantum Ledgerline mobile home screen showing quarter budget, advance outstanding and recent activity."
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>Your quarter, at a glance</figcaption>
              </figure>
              <figure className="phone" data-share="mobile-capture" data-share-label="Snap, review, submit">
                <div className="frame">
                  <img
                    src="/qll/app-capture.png"
                    alt="Quantum Ledgerline capture review screen showing an extracted receipt ready to submit."
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>Snap, review, submit</figcaption>
              </figure>
              <figure className="phone" data-share="mobile-approvals" data-share-label="Approvals with context">
                <div className="frame">
                  <img
                    src="/qll/app-approvals.png"
                    alt="Quantum Ledgerline approvals inbox listing claims awaiting a decision."
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>Approvals with context</figcaption>
              </figure>
            </div>
            <div className="mobile-highlights r in" role="list">
              {mobileHighlights.map(({ label, Icon }, i) => (
                <div key={label} className="mobile-highlight" role="listitem">
                  {i > 0 ? <span className="mobile-highlight-dot" aria-hidden="true" /> : null}
                  <Icon size={14} strokeWidth={2.25} className="mobile-highlight-icon" aria-hidden="true" />
                  <span className="mobile-highlight-label">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="s paper" id="team">
          <div className="wrap" data-share="team" data-share-label="Founder-led. Globally distributed.">
            <p className="eyebrow r">Why us</p>
            <h2 className="h2 r">Founder-led. Globally distributed.</h2>
            <p className="team-proof r">
              <span>Tested by Accountants.</span>
              <span className="team-proof-dot" aria-hidden="true" />
              <span>Purpose built product for bookkeeping.</span>
            </p>
            <p className="lead r">
              A team of IITians, Chartered Accountants and industry process-automation experts. Startup
              velocity, with enterprise rigour.
            </p>
            <div className="actions r">
              <a
                className="btn btn-primary"
                href={externalLinks.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                Website
              </a>
            </div>
          </div>
        </section>

        <section className="s dark" id="presence">
          <div className="wrap">
            <p className="eyebrow r">Presence</p>
            <h2 className="h2 r">One global team. Close to yours.</h2>
            <p className="lead r">Connect with us across continents globally.</p>

            <div className="presence-map r" data-share="presence-map" data-share-label="One global team">
              <WorldMap dots={presenceMapDots} lineColor="#2FD4B5" />

              <div className="presence-offices">
                {presenceOffices.map((loc) => (
                  <div key={loc.city} className="presence-office" data-share={`office-${loc.city.toLowerCase()}`} data-share-label={loc.city}>
                    <div className="presence-office-city">
                      <span className={`presence-dot ${loc.color}`} />
                      <h3>{loc.city}</h3>
                    </div>
                    <p className="presence-office-name">{loc.name}</p>
                    <p className="presence-office-addr">{loc.addr}</p>
                    <div className="presence-office-contact">
                      {loc.contact.map((info) => (
                        <p key={info}>{info}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="s paper qll-pricing" id="pricing">
          <div className="wrap">
            <div className="qll-pricing-head r">
              <h2>Simple, Transparent Pricing</h2>
              <p>Choose the plan that fits your business.</p>
            </div>

            <div className="qll-pricing-grid r">
              {pricingPlans.map((plan) => (
                <PricingCard key={plan.name} plan={plan} />
              ))}
            </div>
          </div>
        </section>

        <section className="s dark ink2 close" id="close">
          <div className="wrap" data-share="close" data-share-label="See it run on your own invoices">
            <p className="eyebrow r">Next step</p>
            <h2 className="h2 r">See it run on your own invoices.</h2>
            <p className="lead r">
              Book a 20-minute call. We run your volume through the model and give you a written
              implementation plan.
            </p>
            <div className="actions r">
              <Link
                className="btn btn-primary"
                to={`${bookDemoPath}?calendar=1`}
                style={{ background: '#2FD4B5', color: '#04161C' }}
              >
                Book a demo
              </Link>
              <a className="btn btn-ghost" href="mailto:sales@highvolt.tech">
                Talk to us
              </a>
            </div>
            <p className="contacts r">
              <a href="mailto:sales@highvolt.tech">sales@highvolt.tech</a>
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
