import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Header from '../components/layout/Header';
import { productNav } from '../data/navigation';

const productCopy = {
  'invoice-to-pay': {
    blurb: 'Capture invoices, check them, and post the entry.',
    thumb: '/images/01_LedgerLine---See-LedgerLine-in-Action.png',
    alt: 'See LedgerLine in action',
  },
  'invoice-to-cash': {
    blurb: 'Bill the customer, collect the payment, and reconcile it.',
    thumb: '/images/02_LedgerLine---Invoice-to-Cash.png',
    alt: 'Invoice-to-cash, automated',
  },
  'team-expenses': {
    blurb: 'Advance requests and expense claims, from raise to payment.',
    thumb: '/images/03_Team-Expenses,-End-to-End.png',
    alt: 'Team expenses, end to end',
  },
  'document-approval': {
    blurb: 'Catch duplicate invoices and hold documents to the approval rules.',
    thumb: '/images/04_LedgerLine-Duplicate-Invoice.png',
    alt: 'Stop duplicate invoices',
  },
  'bank-to-books': {
    blurb: 'Turn bank transactions into the books in minutes.',
    thumb: '/images/05_Bank-Transactions-to-Financials-in-Minutes.png',
    alt: 'Bank transactions to financials in minutes',
  },
};

export default function ProductsPage() {
  useEffect(() => {
    document.body.classList.remove('qll-page');
    document.title = 'Products — Quantum Ledger Line';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto w-full max-w-[720px] px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
        <p className="font-mono text-[12px] uppercase tracking-[0.28em] text-muted-foreground">
          Product
        </p>
        <h1 className="mt-2 text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
          Products
        </h1>
        <ul className="mt-8 flex flex-col gap-3">
          {productNav.map((product) => {
            const copy = productCopy[product.slug];
            return (
              <li key={product.slug} data-share={product.slug} data-share-label={product.label}>
                <Link
                  to={{
                    pathname: '/',
                    hash:
                      {
                        'invoice-to-pay': 'invoice-to-pay',
                        'invoice-to-cash': 'invoice-to-cash',
                        'team-expenses': 'team-expenses',
                        'document-approval': 'controls',
                        'bank-to-books': 'bank-to-books',
                      }[product.slug] || 'product',
                  }}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-card/60 p-3 hover-elevate sm:p-4"
                >
                  <img
                    src={copy.thumb}
                    alt={copy.alt}
                    className="h-16 w-28 shrink-0 rounded-lg object-cover sm:h-20 sm:w-36"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium text-foreground sm:text-lg">
                      {product.label}
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">{copy.blurb}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
