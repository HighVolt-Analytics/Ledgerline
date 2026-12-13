import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { bookDemoPath } from '../../data/navigation';
import { createBookingApi } from '../../lib/bookingClient';

const STORAGE_KEY = 'll-book-demo-popup';
const API_BASE = import.meta.env.DEV ? '/booking-api' : 'https://func-qvm-bookdemo-prod-aue.azurewebsites.net';
const V2_API_BASE = String(import.meta.env.VITE_BOOKING_V2_API_BASE || '').trim() || API_BASE;
const TURNSTILE_SITE_KEY = String(import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim();
const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let turnstileLoading;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  turnstileLoading ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.onload = () => window.turnstile ? resolve(window.turnstile) : reject(new Error('Security check unavailable.'));
    script.onerror = () => { turnstileLoading = null; reject(new Error('Security check unavailable.')); };
    document.head.appendChild(script);
  });
  return turnstileLoading;
}
const api = createBookingApi({ baseUrl: API_BASE, v2BaseUrl: V2_API_BASE });

const STATS = [
  { value: '40%', label: 'Cost savings', icon: 'coins' },
  { value: '98%', label: 'Processing time saved', icon: 'clock' },
  { value: '24/7', label: 'Automated & accurate', icon: 'shield' },
];

function alreadyDismissed() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function rememberDismissed() {
  try {
    sessionStorage.setItem(STORAGE_KEY, '1');
  } catch {
    /* Private browsing can block storage. Closing still works for this view. */
  }
}

function StatIcon({ name }) {
  if (name === 'coins') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <ellipse cx="12" cy="7" rx="7" ry="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }
  if (name === 'clock') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 8v4.5l3 2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5 19 6.5v5.2c0 4.2-2.8 7.2-7 8.8-4.2-1.6-7-4.6-7-8.8V6.5L12 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="m9 12 2 2 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FieldIcon({ name }) {
  if (name === 'user') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M5.5 19.2c1.4-2.8 3.6-4 6.5-4s5.1 1.2 6.5 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === 'mail') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="m4.5 7 7.5 6L19.5 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === 'company') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20V6.5A1.5 1.5 0 0 1 5.5 5h7A1.5 1.5 0 0 1 14 6.5V20" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M14 10h4.5A1.5 1.5 0 0 1 20 11.5V20M4 20h16M7.5 9h3M7.5 13h3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 4.5h2.2l1.2 2.8-1.6 1a12 12 0 0 0 5.9 5.9l1-1.6 2.8 1.2V19a1.5 1.5 0 0 1-1.6 1.5A14.5 14.5 0 0 1 3.5 6.1 1.5 1.5 0 0 1 5 4.5H8Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export default function BookDemoPopup() {
  const { pathname } = useLocation();
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const captchaRef = useRef(null);
  const widgetRef = useRef(null);
  const enquiryKeyRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const onBookDemoPage = pathname === bookDemoPath;

  useEffect(() => {
    if (onBookDemoPage || alreadyDismissed()) {
      setOpen(false);
      return;
    }
    setOpen(true);
  }, [onBookDemoPage]);

  useEffect(() => () => {
    if (widgetRef.current !== null && window.turnstile) window.turnstile.remove(widgetRef.current);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        rememberDismissed();
        setOpen(false);
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  const dismiss = () => {
    rememberDismissed();
    setOpen(false);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (submitting || sent) return;
    setSubmitting(true);
    setMessage('');
    const data = new FormData(event.currentTarget);
    try {
      if (!TURNSTILE_SITE_KEY || !window.crypto?.randomUUID) throw new Error('The form is temporarily unavailable. Please try again later.');
      const turnstile = await loadTurnstile();
      const turnstileToken = await new Promise((resolve, reject) => {
        widgetRef.current = turnstile.render(captchaRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          action: 'book_demo',
          size: 'invisible',
          callback: resolve,
          'error-callback': () => reject(new Error('The security check could not be completed. Please try again.')),
          'expired-callback': () => reject(new Error('The security check expired. Please try again.')),
        });
        turnstile.execute(widgetRef.current);
      });
      const result = await api.submitEnquiry({
        site: 'ledgerline',
        source: 'homepage_popup',
        fullName: String(data.get('name') ?? '').trim(),
        workEmail: String(data.get('email') ?? '').trim(),
        company: String(data.get('company') ?? '').trim(),
        phoneNumber: String(data.get('phone') ?? '').trim(),
        idempotencyKey: (enquiryKeyRef.current ||= window.crypto.randomUUID()),
        turnstileToken,
      });
      if (result.httpStatus !== 200 || result.body?.status !== 'received') {
        throw new Error(result.body?.status === 'rate_limited' ? 'Too many attempts. Please wait and try again.' : 'We could not send your enquiry. Please try again or email arup@highvolt.tech.');
      }
      setSent(true);
      setMessage('Thanks for getting in touch. We will contact you shortly.');
      rememberDismissed();
    } catch (error) {
      setMessage(error?.message || 'We could not send your enquiry. Please try again.');
    } finally {
      if (widgetRef.current !== null && window.turnstile) {
        window.turnstile.remove(widgetRef.current);
        widgetRef.current = null;
      }
      setSubmitting(false);
    }
  };

  return (
    <div className="demo-pop">
      <button type="button" className="demo-pop__backdrop" aria-label="Close book a demo" onClick={dismiss} />
      <div
        ref={dialogRef}
        className="demo-pop__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <button ref={closeRef} type="button" className="demo-pop__close" onClick={dismiss}>
          <span className="demo-pop__close-icon" aria-hidden="true" />
          <span className="demo-pop__sr">Close</span>
        </button>

        <div className="demo-pop__top">
          <div className="demo-pop__brand">
            <img className="demo-pop__logo" src="/ledgerlink-logo.png" alt="" />
            <div>
              <p className="demo-pop__brand-name">LedgerLine</p>
              <p className="demo-pop__brand-by">by High Volt Analytics</p>
            </div>
          </div>
        </div>

        <div className="demo-pop__body">
          <div className="demo-pop__copy">
            <h2 id={titleId} className="demo-pop__title">
              Reduce your accounting costs <span>by 40%.</span>
            </h2>
            <p id={descriptionId} className="demo-pop__lead">
              Automate invoice-to-pay, eliminate repetitive accounting work and retain complete financial control.
            </p>
            <div className="demo-pop__offer">
              <ul className="demo-pop__stats">
                {STATS.map((item) => (
                  <li key={item.label} className="demo-pop__glass">
                    <span className="demo-pop__mark" aria-hidden="true">
                      <StatIcon name={item.icon} />
                    </span>
                    <span className="demo-pop__stat-copy">
                      <strong>{item.value}</strong> {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <form className="demo-pop__panel" onSubmit={onSubmit}>
            <h3 className="demo-pop__panel-title">
              Get in <span>Touch</span>
            </h3>
            <label className="demo-pop__field">
              <span className="demo-pop__field-icon">
                <FieldIcon name="user" />
              </span>
              <input name="name" type="text" required autoComplete="name" placeholder="Full Name *" aria-label="Full Name" />
            </label>
            <label className="demo-pop__field">
              <span className="demo-pop__field-icon">
                <FieldIcon name="mail" />
              </span>
              <input name="email" type="email" required autoComplete="email" placeholder="Work Email *" aria-label="Work Email" />
            </label>
            <label className="demo-pop__field">
              <span className="demo-pop__field-icon">
                <FieldIcon name="company" />
              </span>
              <input name="company" type="text" required autoComplete="organization" placeholder="Company *" aria-label="Company" />
            </label>
            <label className="demo-pop__field">
              <span className="demo-pop__field-icon">
                <FieldIcon name="phone" />
              </span>
              <input name="phone" type="tel" autoComplete="tel" placeholder="Phone Number" aria-label="Phone Number" />
            </label>
            <div ref={captchaRef} aria-hidden="true" />
            <button className="demo-pop__cta" type="submit" disabled={submitting || sent}>
              {submitting ? 'Sending…' : sent ? 'Enquiry sent' : 'Get in Touch'}
              {!submitting && <span aria-hidden="true">→</span>}
            </button>
            {message && <p className="demo-pop__note" role="status">{message}</p>}
            <p className="demo-pop__note">30 minutes · Personalised ROI assessment · No obligation</p>
          </form>
        </div>
      </div>
    </div>
  );
}
