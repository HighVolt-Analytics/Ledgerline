import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { bookDemoPath } from '../../data/navigation';
import { createBookingApi, enquiryAttemptForDetails } from '../../lib/bookingClient';

const STORAGE_KEY = 'll-book-demo-popup';
const API_BASE = import.meta.env.DEV ? '/booking-api' : 'https://func-qvm-bookdemo-prod-aue.azurewebsites.net';
const V2_API_BASE = String(import.meta.env.VITE_BOOKING_V2_API_BASE || '').trim() || API_BASE;
const TURNSTILE_SITE_KEY = String(import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim();
const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const TURNSTILE_TOKEN_TTL_MS = 4 * 60 * 1000;
const TURNSTILE_TOKEN_TIMEOUT_MS = 20 * 1000;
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

function markEnquiryTiming(stage) {
  try {
    performance.mark(`ledgerline-enquiry-${stage}`);
  } catch {
    // Performance marks are optional and never block an enquiry.
  }
}

function failTurnstileRequest(tokenRef, pendingRef, message) {
  tokenRef.current = null;
  const pending = pendingRef.current;
  if (!pending) return;
  pendingRef.current = null;
  window.clearTimeout(pending.timeout);
  pending.reject(new Error(message));
}

async function requestEnquiryToken({ containerRef, widgetRef, turnstileRef, tokenRef, pendingRef, executedRef }) {
  const turnstile = await loadTurnstile();
  if (!containerRef.current) throw new Error('The security check could not be completed. Please try again.');

  if (widgetRef.current === null) {
    let renderedId = null;
    renderedId = turnstile.render(containerRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      action: 'book_demo',
      size: 'invisible',
      callback: (token) => {
        if (widgetRef.current !== renderedId) return;
        if (typeof token !== 'string' || !token.trim()) {
          failTurnstileRequest(tokenRef, pendingRef, 'The security check could not be completed. Please try again.');
          return;
        }
        tokenRef.current = { value: token, expiresAt: Date.now() + TURNSTILE_TOKEN_TTL_MS };
        markEnquiryTiming('token-available');
        const pending = pendingRef.current;
        if (!pending) return;
        pendingRef.current = null;
        window.clearTimeout(pending.timeout);
        pending.resolve(token);
      },
      'error-callback': () => failTurnstileRequest(tokenRef, pendingRef, 'The security check could not be completed. Please try again.'),
      'expired-callback': () => failTurnstileRequest(tokenRef, pendingRef, 'The security check expired. Please try again.'),
    });
    widgetRef.current = renderedId;
    turnstileRef.current = turnstile;
  }

  const cached = tokenRef.current;
  if (cached && cached.expiresAt - Date.now() > 30_000) return cached.value;
  if (pendingRef.current) return pendingRef.current.promise;

  tokenRef.current = null;
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  const pending = { promise, resolve, reject, timeout: null };
  pending.timeout = window.setTimeout(() => {
    if (pendingRef.current !== pending) return;
    pendingRef.current = null;
    tokenRef.current = null;
    reject(new Error('The security check is taking too long. Please try again.'));
  }, TURNSTILE_TOKEN_TIMEOUT_MS);
  pendingRef.current = pending;

  try {
    if (executedRef.current) turnstile.reset(widgetRef.current);
    executedRef.current = true;
    turnstile.execute(widgetRef.current);
  } catch {
    failTurnstileRequest(tokenRef, pendingRef, 'The security check could not be completed. Please try again.');
  }
  return promise;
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
  const launcherRef = useRef(null);
  const formRef = useRef(null);
  const captchaRef = useRef(null);
  const widgetRef = useRef(null);
  const turnstileRef = useRef(null);
  const tokenRef = useRef(null);
  const pendingTokenRef = useRef(null);
  const tokenExecutedRef = useRef(false);
  const enquiryAttemptRef = useRef(null);
  const submitLockRef = useRef(false);
  const sentRef = useRef(false);
  const wasOpenRef = useRef(false);
  const timersRef = useRef([]);
  const [open, setOpen] = useState(false);
  const [showLauncher, setShowLauncher] = useState(false);
  const [closing, setClosing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [toast, setToast] = useState(false);
  const onBookDemoPage = pathname === bookDemoPath;

  useEffect(() => {
    if (onBookDemoPage) {
      setOpen(false);
      setShowLauncher(false);
      return;
    }
    if (alreadyDismissed()) {
      setOpen(false);
      setShowLauncher(true);
      return;
    }
    setOpen(true);
    setShowLauncher(false);
  }, [onBookDemoPage]);

  useEffect(() => () => {
    if (widgetRef.current !== null && window.turnstile) window.turnstile.remove(widgetRef.current);
    for (const timer of timersRef.current) window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current && !onBookDemoPage) window.requestAnimationFrame(() => launcherRef.current?.focus());
      wasOpenRef.current = false;
      return undefined;
    }
    wasOpenRef.current = true;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        dismiss();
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
  }, [open, onBookDemoPage]);

  useEffect(() => {
    if (!open || onBookDemoPage || !TURNSTILE_SITE_KEY) return undefined;

    // Load and execute while the customer fills the form; submission can use
    // this token immediately if it is still fresh.
    void requestEnquiryToken({
      containerRef: captchaRef,
      widgetRef,
      turnstileRef,
      tokenRef,
      pendingRef: pendingTokenRef,
      executedRef: tokenExecutedRef,
    }).catch(() => {});

    return () => {
      failTurnstileRequest(tokenRef, pendingTokenRef, 'The security check could not be completed. Please try again.');
      tokenRef.current = null;
      if (widgetRef.current !== null && turnstileRef.current) {
        turnstileRef.current.remove(widgetRef.current);
        widgetRef.current = null;
        turnstileRef.current = null;
      }
      tokenExecutedRef.current = false;
    };
  }, [open, onBookDemoPage]);

  const clearTimers = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  const dismiss = () => {
    if (submitLockRef.current) return;
    clearTimers();
    rememberDismissed();
    setOpen(false);
    setClosing(false);
    setShowLauncher(!onBookDemoPage);
    if (sentRef.current) {
      setToast(true);
      timersRef.current.push(window.setTimeout(() => setToast(false), 4000));
    }
  };

  const openEnquiry = () => {
    clearTimers();
    formRef.current?.reset();
    enquiryAttemptRef.current = null;
    setMessage('');
    sentRef.current = false;
    setSent(false);
    setClosing(false);
    setToast(false);
    setShowLauncher(false);
    setOpen(true);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (submitLockRef.current || submitting || sent) return;
    markEnquiryTiming('click');
    submitLockRef.current = true;
    setSubmitting(true);
    setMessage('');
    const data = new FormData(event.currentTarget);
    const details = [
      String(data.get('name') ?? '').trim(),
      String(data.get('email') ?? '').trim(),
      String(data.get('company') ?? '').trim(),
      String(data.get('phone') ?? '').trim(),
    ];
    try {
      if (!TURNSTILE_SITE_KEY || !window.crypto?.randomUUID) throw new Error('The form is temporarily unavailable. Please try again later.');
      enquiryAttemptRef.current = enquiryAttemptForDetails(
        enquiryAttemptRef.current,
        details,
        () => window.crypto.randomUUID(),
      );
      const turnstileStarted = performance.now();
      const turnstileToken = await requestEnquiryToken({
        containerRef: captchaRef,
        widgetRef,
        turnstileRef,
        tokenRef,
        pendingRef: pendingTokenRef,
        executedRef: tokenExecutedRef,
      });
      const turnstileTokenMs = Math.round(performance.now() - turnstileStarted);
      // Tokens are single-use. Discard before sending, including on network
      // failure, so a retry always obtains a fresh proof.
      tokenRef.current = null;
      markEnquiryTiming('api-request-start');
      const result = await api.submitEnquiry({
        site: 'ledgerline',
        source: 'homepage_popup',
        fullName: details[0],
        workEmail: details[1],
        company: details[2],
        phoneNumber: details[3],
        idempotencyKey: enquiryAttemptRef.current.key,
        turnstileToken,
        clientTimings: { turnstileTokenMs },
      });
      markEnquiryTiming('api-response');
      if (result.httpStatus !== 200 || result.body?.status !== 'received') {
        if (result.body?.status === 'rate_limited') throw new Error('Too many attempts. Please wait a little and try again.');
        if (result.body?.status === 'verification_failed' || result.body?.status === 'verification_unavailable') throw new Error('The security check could not be completed. Please try again.');
        throw new Error('We could not send your enquiry. Please try again or email arup@highvolt.tech.');
      }
      markEnquiryTiming('success-animation');
      setSent(true);
      sentRef.current = true;
      setMessage('');
      rememberDismissed();
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      timersRef.current.push(window.setTimeout(() => {
        setClosing(true);
        timersRef.current.push(window.setTimeout(() => {
          setOpen(false);
          setShowLauncher(true);
          setToast(true);
          timersRef.current.push(window.setTimeout(() => setToast(false), 4000));
        }, reduceMotion ? 0 : 320));
      }, 2000));
    } catch (error) {
      const expected = /^(The form is temporarily unavailable|The security check|Security check|Too many attempts)/.test(error?.message || '');
      setMessage(expected ? error.message : 'We could not send your enquiry. Please check your connection and try again, or email arup@highvolt.tech.');
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
      if (!sentRef.current && open && !onBookDemoPage && TURNSTILE_SITE_KEY) {
        void requestEnquiryToken({
          containerRef: captchaRef,
          widgetRef,
          turnstileRef,
          tokenRef,
          pendingRef: pendingTokenRef,
          executedRef: tokenExecutedRef,
        }).catch(() => {});
      }
    }
  };

  return (
    <>
    {open && <div className={`demo-pop${closing ? ' demo-pop--closing' : ''}`}>
      <button type="button" className="demo-pop__backdrop" aria-label="Close Get in Touch" onClick={dismiss} />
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
          <a className="demo-pop__savings demo-pop__glass" href="/opportunity-calculator/index.html">
            Find your saving opportunities
          </a>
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

          <form ref={formRef} className="demo-pop__panel" onSubmit={onSubmit} aria-busy={submitting}>
            {sent ? (
              <section className="demo-pop__success" role="status" aria-live="polite">
                <span className="demo-pop__success-mark" aria-hidden="true">
                  <svg viewBox="0 0 48 48" focusable="false">
                    <circle cx="24" cy="24" r="21" />
                    <path d="m14 24 7 7 14-15" />
                  </svg>
                </span>
                <h3>Thank you!</h3>
                <p>Your enquiry has been received. Our team will be in touch shortly.</p>
              </section>
            ) : <>
            <h3 className="demo-pop__panel-title">
              Get in <span>Touch</span>
            </h3>
            <label className="demo-pop__field">
              <span className="demo-pop__field-icon">
                <FieldIcon name="user" />
              </span>
              <input name="name" type="text" required autoComplete="name" placeholder="Full Name *" aria-label="Full Name" disabled={submitting} />
            </label>
            <label className="demo-pop__field">
              <span className="demo-pop__field-icon">
                <FieldIcon name="mail" />
              </span>
              <input name="email" type="email" required autoComplete="email" placeholder="Work Email *" aria-label="Work Email" disabled={submitting} />
            </label>
            <label className="demo-pop__field">
              <span className="demo-pop__field-icon">
                <FieldIcon name="company" />
              </span>
              <input name="company" type="text" required autoComplete="organization" placeholder="Company *" aria-label="Company" disabled={submitting} />
            </label>
            <label className="demo-pop__field">
              <span className="demo-pop__field-icon">
                <FieldIcon name="phone" />
              </span>
              <input name="phone" type="tel" autoComplete="tel" placeholder="Phone Number" aria-label="Phone Number" disabled={submitting} />
            </label>
            <div ref={captchaRef} aria-hidden="true" />
            <button className="demo-pop__cta" type="submit" disabled={submitting} aria-busy={submitting}>
              {submitting && <span className="demo-pop__spinner" aria-hidden="true" />}
              {submitting ? 'Submitting...' : 'Get in Touch'}
              {!submitting && <span aria-hidden="true">→</span>}
            </button>
            {message && <p className="demo-pop__error" role="alert">{message}</p>}
            <p className="demo-pop__note">30 minutes · Personalised ROI assessment · No obligation</p>
            </>}
          </form>
        </div>
      </div>
    </div>}
    {showLauncher && !onBookDemoPage && <button ref={launcherRef} className="demo-pop__launcher" type="button" onClick={openEnquiry}>Get in Touch</button>}
    {toast && <div className="demo-pop__toast" role="status" aria-live="polite">Your enquiry has been sent.</div>}
    </>
  );
}
