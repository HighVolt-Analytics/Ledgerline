import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { tourPath } from '../data/navigation';
import { Clock, FileCheck2, Hand, Play, ShieldCheck, Target } from 'lucide-react';
import Header from '../components/layout/Header';
import SiteFooter from '../components/layout/SiteFooter';
import {
  BOOKING_V2_SITE,
  CONTACT,
  buildBookingPayload,
  buildCalendarMonth,
  buildDateOptions,
  buildMarketDateOptions,
  calendarMonthForNow,
  calendarMonthFromDays,
  confirmationDetails,
  countryNameForApi,
  countryOptions,
  createBookingApi,
  detectTimeZone,
  formatSydneyTime,
  formatZoneTime,
  idempotencyKeyFor,
  interpretAvailability,
  interpretBooking,
  isBookingConfigured,
  isBookingV2Enabled,
  localEquivalent,
  shiftCalendarMonth,
  sydneyZoneLabel,
  zoneLabel,
} from '../lib/bookingClient';
import '../qll.css';

const API_BASE = import.meta.env.DEV
  ? '/booking-api'
  : 'https://func-qvm-bookdemo-prod-aue.azurewebsites.net';
const V2_API_BASE = String(import.meta.env.VITE_BOOKING_V2_API_BASE || '').trim();
const SITE_KEY = String(import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim();
const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const V2_ON = isBookingV2Enabled();
const COUNTRIES = countryOptions();
const BOOKING_READY = isBookingConfigured({
  siteKey: SITE_KEY,
  apiBase: V2_ON ? V2_API_BASE || API_BASE : API_BASE,
});
const MAILTO = `mailto:${CONTACT}?subject=Book%20a%20Demo`;
const PARTNER = 'We are an accounting, audit or vCFO firm';

const EMPTY = {
  size: '',
  partner: false,
  system: '',
  systemName: '',
  bottleneck: '',
  first: '',
  last: '',
  email: '',
  phone: '',
  org: '',
  country: '',
  timeZone: detectTimeZone(),
  consent: false,
};

function valuesFromLead(lead) {
  if (!lead) return EMPTY;
  const parts = String(lead.name || '').trim().split(/\s+/).filter(Boolean);
  return {
    ...EMPTY,
    first: parts[0] || '',
    last: parts.slice(1).join(' '),
    email: lead.email || '',
    org: lead.company || '',
    phone: lead.phone || '',
  };
}

const EXPECT = [
  [Clock, '30 minutes on video, at a time that suits you.'],
  [Target, 'We map your invoice-to-pay workflow and current ERP.'],
  [FileCheck2, 'See invoice capture, validation, coding and matching.'],
  [ShieldCheck, 'Review approvals, exceptions, audit trail and integration.'],
  [Hand, 'No obligation. Pricing follows document volumes and setup.'],
];

let turnstileLoading = null;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  turnstileLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')));
    script.onerror = () => {
      turnstileLoading = null;
      reject(new Error('turnstile'));
    };
    document.head.appendChild(script);
  });
  return turnstileLoading;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollToNode(node) {
  node?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
}

function validate(values) {
  const errors = {};
  if (!values.country) errors.country = 'Please select your country.';
  if (!values.last.trim()) errors.last = 'Please enter your last name.';
  if (!values.first.trim()) errors.first = 'Please enter your first name.';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email.trim())) errors.email = 'Please enter a valid email address.';
  if (values.phone.trim() && !/^[0-9+()\s.-]{6,32}$/.test(values.phone.trim())) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (!values.org.trim()) errors.org = 'Please enter your business or accounting firm.';
  if (!values.consent) errors.consent = 'Please confirm so we can contact you.';
  return errors;
}

function Choice({ name, value, checked, onChange, children, center, stack, disabled, label, type = 'radio' }) {
  return (
    <label className={`choice${center ? ' choice--center' : ''}${stack ? ' choice--stack' : ''}`}>
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        aria-label={label}
        onChange={onChange}
      />
      <span>{children}</span>
    </label>
  );
}

/** One searchable country control: search and selected value share the same field. */
function CountryCombobox({ id, value, options, disabled, invalid, onChange }) {
  const listId = useId();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const selected = options.find((item) => item.code === value) || null;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((item) => item.name.toLowerCase().includes(q) || item.code.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (!open) setQuery(selected?.name || '');
  }, [open, selected?.name]);

  useEffect(() => {
    if (!open) return undefined;
    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query, open]);

  function choose(code) {
    onChange(code);
    setOpen(false);
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActive((index) => Math.min(index + 1, Math.max(filtered.length - 1, 0)));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
      return;
    }
    if (event.key === 'Enter') {
      if (!open) return;
      event.preventDefault();
      const item = filtered[active];
      if (item) choose(item.code);
      return;
    }
    if (event.key === 'Escape') {
      setOpen(false);
      setQuery(selected?.name || '');
    }
  }

  return (
    <div className={`book-combobox${open ? ' is-open' : ''}`} ref={rootRef}>
      <input type="hidden" name="country" value={value} />
      <input
        className="book-input book-combobox__input"
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-invalid={invalid ? 'true' : undefined}
        autoComplete="country-name"
        placeholder="Search country"
        value={open ? query : selected?.name || ''}
        disabled={disabled}
        onFocus={() => {
          setQuery(selected?.name || '');
          setOpen(true);
        }}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          if (value) onChange('');
        }}
        onKeyDown={onKeyDown}
      />
      {open ? (
        <ul className="book-combobox__list" id={listId} role="listbox">
          {filtered.length ? (
            filtered.map((item, index) => (
              <li key={item.code} role="presentation">
                <button
                  type="button"
                  role="option"
                  className={`book-combobox__option${item.code === value ? ' is-selected' : ''}${index === active ? ' is-active' : ''}`}
                  aria-selected={item.code === value}
                  onMouseEnter={() => setActive(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(item.code)}
                >
                  {item.name}
                </button>
              </li>
            ))
          ) : (
            <li className="book-combobox__empty" role="presentation">
              No countries match
            </li>
          )}
        </ul>
      ) : null}
    </div>
  );
}

export default function BookDemoPage() {
  const location = useLocation();
  const locationState = location.state;
  const lead = locationState?.lead;
  const openCalendar = Boolean(locationState?.calendar) || new URLSearchParams(location.search).get('calendar') === '1';
  const api = useRef(createBookingApi({ baseUrl: API_BASE, v2BaseUrl: V2_API_BASE || API_BASE })).current;
  const [values, setValues] = useState(() => valuesFromLead(lead));
  const [errors, setErrors] = useState({});
  const [stage, setStage] = useState(openCalendar ? 'times' : 'questions');
  const [days, setDays] = useState([]);
  const [marketZone, setMarketZone] = useState(null);
  const [date, setDate] = useState(null);
  const [slot, setSlot] = useState(null);
  const [calMonth, setCalMonth] = useState(() => calendarMonthFromDays([], null));
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState('');
  const [status, setStatus] = useState('');
  const [stepError, setStepError] = useState(false);
  const [tsError, setTsError] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [pending, setPending] = useState(null);
  const calendar = useMemo(
    () => buildCalendarMonth(calMonth.year, calMonth.month, days, date),
    [calMonth, days, date],
  );
  const attemptRef = useRef(null);
  const widgetId = useRef(null);
  const tsBox = useRef(null);
  const formRef = useRef(null);
  const stepRef = useRef(null);
  const resultRef = useRef(null);

  useEffect(() => {
    document.body.classList.add('qll-page');
    document.title = 'Book a demo — Quantum Ledger Line';
    if (!openCalendar) window.scrollTo(0, 0);
    return () => document.body.classList.remove('qll-page');
  }, []);

  useEffect(() => {
    if (!openCalendar) return undefined;
    let cancelled = false;
    loadTimes().then((loaded) => {
      if (cancelled || !loaded) return;
      requestAnimationFrame(() => {
        const node = stepRef.current;
        if (!node) return;
        node.style.scrollMarginTop = '96px';
        node.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      });
    });
    return () => {
      cancelled = true;
    };
  }, [openCalendar]);

  useEffect(() => {
    if (stage !== 'times') return undefined;
    let cancelled = false;
    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !tsBox.current || widgetId.current !== null) return;
        widgetId.current = turnstile.render(tsBox.current, {
          sitekey: SITE_KEY,
          action: 'book_demo',
          theme: 'dark',
          size: 'flexible',
          callback: (next) => {
            setToken(next);
            setTsError(false);
          },
          'expired-callback': () => setToken(''),
          'timeout-callback': () => setToken(''),
          'error-callback': () => {
            setToken('');
            setStatus(`The security check couldn't run. Please refresh the page, or email ${CONTACT}.`);
          },
        });
      })
      .catch(() => {
        if (!cancelled) setStatus(`The security check couldn't load. Please refresh the page, or email ${CONTACT}.`);
      });
    return () => {
      cancelled = true;
      if (widgetId.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetId.current);
        } catch {
          /* widget already gone */
        }
        widgetId.current = null;
      }
    };
  }, [stage]);

  useEffect(() => {
    if (stage !== 'booked' && stage !== 'pending' && stage !== 'unavailable') return;
    const node = resultRef.current;
    node?.focus({ preventScroll: true });
    scrollToNode(node);
  }, [stage]);

  const activeDay = days.find((day) => day.date === date);
  const zoneNote = marketZone
    ? `All times are ${zoneLabel(new Date(activeDay?.slots?.[0]?.start || Date.now()), marketZone)}.`
    : activeDay?.slots?.[0]
      ? `All times are Sydney time, ${sydneyZoneLabel(new Date(activeDay.slots[0].start))}.`
      : 'All times are Sydney time.';
  const timesHint = !activeDay?.slots?.length
    ? 'Choose a date to see available times.'
    : `${activeDay.slots.length} available ${activeDay.slots.length === 1 ? 'time' : 'times'} on ${activeDay.longLabel}.`;

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function resetTurnstile() {
    setToken('');
    if (window.turnstile && widgetId.current !== null) {
      try {
        window.turnstile.reset(widgetId.current);
      } catch {
        widgetId.current = null;
      }
    }
  }

  async function loadTimes(nextValues = values) {
    setBusy(true);
    setBusyLabel('Loading times…');
    const country = countryNameForApi(nextValues.country, COUNTRIES) || nextValues.country;
    const res = await (V2_ON
      ? api.availabilityV2(BOOKING_V2_SITE, country, nextValues.timeZone || detectTimeZone())
      : api.availability());
    setBusy(false);
    if (res.network) {
      setStatus(`We couldn't load available times. Check your connection and try again, or email ${CONTACT}.`);
      return false;
    }
    const parsed = interpretAvailability(res.httpStatus, res.body, res.headers);
    if (parsed.kind === 'unavailable') {
      setStage('unavailable');
      return false;
    }
    if (parsed.kind !== 'ok') {
      setStatus(parsed.message);
      return false;
    }
    const usingMarket = V2_ON && Boolean(parsed.timeZone);
    setMarketZone(usingMarket ? parsed.timeZone : null);
    const nextDays = usingMarket
      ? buildMarketDateOptions(new Date(), parsed.slots, parsed)
      : buildDateOptions(new Date(), parsed.slots);
    const first = nextDays.find((day) => day.available);
    setDays(nextDays);
    setDate(first ? first.date : null);
    setSlot(null);
    setCalMonth(calendarMonthFromDays(nextDays, first?.date || null));
    setStepError(false);
    if (!parsed.slots.length) {
      setStatus(`No times are available in the next 14 days. Please email ${CONTACT} and we'll arrange one.`);
    } else {
      setStatus('');
    }
    return true;
  }

  async function book() {
    if (!slot) {
      setStepError(true);
      setStatus('Please choose a time.');
      scrollToNode(stepRef.current);
      return;
    }
    if (!token) {
      setTsError(true);
      setStatus('Please complete the security check.');
      scrollToNode(tsBox.current?.closest('.field') || tsBox.current);
      return;
    }
    const email = values.email.trim();
    attemptRef.current = idempotencyKeyFor(
      attemptRef.current,
      { slotStart: slot.start, email },
      () => crypto.randomUUID(),
    );
    const payload = buildBookingPayload({
      form: {
        get: (name) => {
          if (name === 'consent') return values.consent ? 'yes' : '';
          if (name === 'size') return [values.size, values.partner ? PARTNER : ''].filter(Boolean).join(' — ');
          return String(values[name] ?? '');
        },
      },
      slotStart: slot.start,
      turnstileToken: token,
      idempotencyKey: attemptRef.current.key,
    });
    setBusy(true);
    setBusyLabel('Booking…');
    setStatus('');
    const country = countryNameForApi(values.country, COUNTRIES) || values.country;
    const res = await (V2_ON
      ? api.bookV2({
          site: BOOKING_V2_SITE,
          timeZone: values.timeZone || detectTimeZone(),
          ...payload,
          answers: { ...payload.answers, country },
        })
      : api.book({
          ...payload,
          answers: { ...payload.answers, country },
        }));
    setBusy(false);
    resetTurnstile();
    if (res.network) {
      setStatus("We couldn't reach the booking service. Please complete the security check and press Confirm booking again — you won't be booked twice.");
      return;
    }
    const parsed = interpretBooking(res.httpStatus, res.body, res.headers);
    if (parsed.kind === 'confirmed') {
      setConfirmation(confirmationDetails(parsed, email, values.timeZone || detectTimeZone()));
      setStage('booked');
      return;
    }
    if (parsed.kind === 'pending') {
      setPending(parsed);
      setStage('pending');
      return;
    }
    if (parsed.kind !== 'retry_later') attemptRef.current = null;
    if (parsed.kind === 'already_booked' || parsed.kind === 'retry_later') {
      setStatus(parsed.message);
      return;
    }
    if (parsed.kind === 'slot_gone') {
      setStatus(parsed.message);
      await loadTimes();
      scrollToNode(stepRef.current);
      return;
    }
    if (parsed.kind === 'invalid') {
      setStatus(parsed.message);
      const next = {};
      for (const field of parsed.fields) {
        next[field] = field === 'consent' ? 'Please confirm so we can contact you.' : 'Please check this detail.';
      }
      setErrors((current) => ({ ...current, ...next }));
      requestAnimationFrame(() => scrollToNode(formRef.current?.querySelector('.has-error')));
      return;
    }
    if (parsed.kind === 'verification') {
      setTsError(true);
      setStatus(parsed.message);
      return;
    }
    if (parsed.kind === 'unavailable') {
      setStage('unavailable');
      return;
    }
    setStatus(parsed.message);
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (busy || stage === 'booked' || stage === 'pending' || stage === 'unavailable') return;
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      requestAnimationFrame(() => scrollToNode(formRef.current?.querySelector('.has-error')));
      return;
    }
    if (!BOOKING_READY) {
      setStage('unavailable');
      return;
    }
    if (stage === 'questions') {
      setStatus('');
      const loaded = await loadTimes();
      if (!loaded) return;
      setStage('times');
      requestAnimationFrame(() => {
        stepRef.current?.querySelector('legend')?.focus({ preventScroll: true });
        scrollToNode(stepRef.current);
      });
      return;
    }
    await book();
  }

  const showingForm = stage === 'questions' || stage === 'times';
  const submitLabel = busy ? busyLabel : stage === 'times' ? 'Confirm booking' : BOOKING_READY ? 'Choose a time' : 'Book my demo';

  return (
    <div className="qll-site book-demo-page">
      <Header />
      <main className="book-demo-main">
        <section className="book-hero">
          <div className="wrap">
            <span className="eyebrow">Book a Demo</span>
            <h1 className="h1">See your workflow, done for you.</h1>
            <p className="lead">
              {openCalendar
                ? 'Choose a date and time for your demonstration.'
                : 'Add your contact details, then choose a date and time.'}
            </p>
          </div>
        </section>

        <section className="book-body">
          <div className="wrap book-split">
            <div className="book-panel">
              {showingForm ? (
                <form
                  className="book-form"
                  ref={formRef}
                  onSubmit={onSubmit}
                  noValidate
                >
                  <fieldset className={`book-fieldset book-contact${errors.consent ? ' has-error' : ''}`}>
                    <legend>Contact details</legend>
                    <div className="book-row">
                      <div className={`book-field${errors.first ? ' has-error' : ''}`}>
                        <label htmlFor="first">First name</label>
                        <input
                          className="book-input"
                          id="first"
                          name="first"
                          autoComplete="given-name"
                          aria-invalid={errors.first ? 'true' : undefined}
                          value={values.first}
                          onChange={(event) => setField('first', event.target.value)}
                        />
                        <span className="err">{errors.first}</span>
                      </div>
                      <div className={`book-field${errors.last ? ' has-error' : ''}`}>
                        <label htmlFor="last">Last name</label>
                        <input
                          className="book-input"
                          id="last"
                          name="last"
                          autoComplete="family-name"
                          aria-invalid={errors.last ? 'true' : undefined}
                          value={values.last}
                          onChange={(event) => setField('last', event.target.value)}
                        />
                        <span className="err">{errors.last}</span>
                      </div>
                      <div className={`book-field${errors.email ? ' has-error' : ''}`}>
                        <label htmlFor="email">Work email</label>
                        <input
                          className="book-input"
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          aria-invalid={errors.email ? 'true' : undefined}
                          value={values.email}
                          onChange={(event) => setField('email', event.target.value)}
                        />
                        <span className="err">{errors.email}</span>
                      </div>
                      <div className={`book-field${errors.phone ? ' has-error' : ''}`}>
                        <label htmlFor="phone">
                          Phone <span className="muted">(optional)</span>
                        </label>
                        <input
                          className="book-input"
                          id="phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          placeholder="04xx xxx xxx"
                          aria-invalid={errors.phone ? 'true' : undefined}
                          value={values.phone}
                          onChange={(event) => setField('phone', event.target.value)}
                        />
                        <span className="err">{errors.phone}</span>
                      </div>
                      <div className={`book-field${errors.org ? ' has-error' : ''}`}>
                        <label htmlFor="org">Business or accounting firm</label>
                        <input
                          className="book-input"
                          id="org"
                          name="org"
                          autoComplete="organization"
                          aria-invalid={errors.org ? 'true' : undefined}
                          value={values.org}
                          onChange={(event) => setField('org', event.target.value)}
                        />
                        <span className="err">{errors.org}</span>
                      </div>
                      <div className={`book-field${errors.country ? ' has-error' : ''}`}>
                        <label htmlFor="country">Country</label>
                        <CountryCombobox
                          id="country"
                          value={values.country}
                          options={COUNTRIES}
                          disabled={busy}
                          invalid={Boolean(errors.country)}
                          onChange={(next) => {
                            setField('country', next);
                            if (stage === 'times' && next) void loadTimes({ ...values, country: next });
                          }}
                        />
                        <span className="err">{errors.country}</span>
                      </div>
                    </div>
                    <label className="book-consent">
                      <input
                        type="checkbox"
                        name="consent"
                        value="yes"
                        checked={values.consent}
                        onChange={(event) => setField('consent', event.target.checked)}
                      />
                      <span>
                        I agree to High Volt Analytics contacting me about this demonstration.
                      </span>
                    </label>
                    <span className="err">{errors.consent}</span>
                  </fieldset>

                  {stage === 'times' ? (
                    <fieldset
                      className={`book-fieldset book-when${stepError ? ' has-error' : ''}`}
                      ref={stepRef}
                      data-booking-step
                    >
                      <legend tabIndex={-1}>Choose a date and time</legend>
                      <div className="book-calendar-head">
                        <p className="book-zone">{zoneNote}</p>
                        <button type="button" className="book-link" disabled={busy} onClick={() => void loadTimes()}>
                          Refresh times
                        </button>
                      </div>
                      <div className="book-scheduler">
                      <div className="book-field book-calendar">
                        <div className="book-calendar-nav">
                          <button
                            type="button"
                            className="book-cal-btn"
                            aria-label="Previous month"
                            disabled={busy}
                            onClick={() => setCalMonth((current) => shiftCalendarMonth(current.year, current.month, -1))}
                          >
                            ‹
                          </button>
                          <p className="book-label" id="bk-date-label">
                            {calendar.label}
                          </p>
                          <button
                            type="button"
                            className="book-cal-btn"
                            aria-label="Next month"
                            disabled={busy}
                            onClick={() => setCalMonth((current) => shiftCalendarMonth(current.year, current.month, 1))}
                          >
                            ›
                          </button>
                          <button
                            type="button"
                            className="book-cal-btn book-cal-btn--today"
                            disabled={busy}
                            onClick={() =>
                              setCalMonth(calendarMonthForNow(new Date(), marketZone || values.timeZone || detectTimeZone()))
                            }
                          >
                            Today
                          </button>
                        </div>
                        <div className="book-calendar-weekdays" aria-hidden>
                          {calendar.weekdays.map((day) => (
                            <span key={day}>{day}</span>
                          ))}
                        </div>
                        <div className="book-calendar-grid" role="radiogroup" aria-labelledby="bk-date-label">
                          {calendar.cells.map((cell) => (
                            <button
                              key={`${cell.date}-${cell.inMonth ? 'in' : 'out'}`}
                              type="button"
                              className={`book-cal-day${cell.selected ? ' is-selected' : ''}${cell.available && cell.inMonth ? ' is-available' : ''}${cell.inMonth ? '' : ' is-outside'}`}
                              disabled={cell.disabled || busy}
                              aria-pressed={cell.selected}
                              onClick={() => {
                                if (cell.disabled) return;
                                setDate(cell.date);
                                setSlot(null);
                                setStepError(false);
                                setStatus('');
                              }}
                            >
                              <span>{cell.day}</span>
                              {cell.available && cell.inMonth ? <i aria-hidden /> : null}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="book-field book-times">
                        <span className="book-label" id="bk-time-label">
                          Time <span className="muted">(30 minutes)</span>
                        </span>
                        <div className="choice-grid booking-times" role="radiogroup" aria-labelledby="bk-time-label">
                          {(activeDay?.slots || []).map((item) => {
                            const local = localEquivalent(item.start, undefined, marketZone || undefined);
                            return (
                              <Choice
                                key={item.start}
                                name="bookingSlot"
                                value={item.start}
                                center
                                stack
                                checked={slot?.start === item.start}
                                onChange={() => {
                                  setSlot(item);
                                  setStepError(false);
                                  setStatus('');
                                }}
                              >
                                <b>{marketZone ? formatZoneTime(item.start, marketZone) : formatSydneyTime(item.start)}</b>
                                {local ? <small>{local} your time</small> : null}
                              </Choice>
                            );
                          })}
                        </div>
                        <p className="book-hint">{timesHint}</p>
                      </div>
                      <p className="book-pick">
                        {slot && activeDay
                          ? `Your demo is set for ${activeDay.longLabel} at ${
                              marketZone ? formatZoneTime(slot.start, marketZone) : formatSydneyTime(slot.start)
                            }.`
                          : 'Choose a date, then a time.'}
                      </p>
                      </div>
                      <span className="err">Please choose a time.</span>
                      <div className={`book-field${tsError ? ' has-error' : ''}`}>
                        <span className="book-label">Security check</span>
                        <div className="turnstile-box" ref={tsBox} />
                        <span className="err">Please complete the security check.</span>
                      </div>
                      <p className="book-fine">
                        Your demo is booked in High Volt Analytics’ Microsoft 365 calendar, which sends your Microsoft Teams invitation.
                        Cloudflare Turnstile checks that this request comes from a person.
                      </p>
                    </fieldset>
                  ) : null}

                  <p className={`book-status${status ? ' is-on' : ''}`} role="status" aria-live="polite">
                    {status}
                  </p>
                  <div className="book-submit">
                    <p className="book-note">
                      {stage === 'times' ? (
                        'Your time is reserved only when this page confirms the booking.'
                      ) : BOOKING_READY ? (
                        marketZone ? `Next, choose a time. Times are shown in ${marketZone}.` : 'Next, choose a 30-minute time. Times are shown in Sydney time.'
                      ) : (
                        <>
                          Online scheduling is temporarily unavailable. To arrange a demo, email{' '}
                          <a className="book-link" href={MAILTO}>
                            {CONTACT}
                          </a>
                          .
                        </>
                      )}
                    </p>
                    <button className="btn btn-primary" type="submit" disabled={busy} aria-busy={busy}>
                      {busy ? <span className="book-spinner" aria-hidden="true" /> : null}
                      {submitLabel}
                    </button>
                  </div>
                </form>
              ) : null}

              {stage === 'booked' && confirmation ? (
                <div className="book-success booked is-on is-celebrating" ref={resultRef} role="status" tabIndex={-1}>
                  <div className="booked-mark" aria-hidden="true">
                    <span className="booked-glow" />
                    <span className="booked-sparks">
                      <i /><i /><i /><i /><i /><i />
                    </span>
                    <span className="ok">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    </span>
                  </div>
                  <h2 className="h2" id="booked-title">You’re booked in.</h2>
                  <p className="book-lead">Your demonstration is confirmed. A Microsoft Teams invitation is on its way.</p>
                  <dl className="booked-summary">
                    <div className="booked-row"><dt>Date</dt><dd>{confirmation.date}</dd></div>
                    <div className="booked-row">
                      <dt>Time</dt>
                      <dd>
                        <span>{confirmation.time}</span>
                        <span className="booked-zone">{confirmation.zone}</span>
                      </dd>
                    </div>
                    {confirmation.local ? (
                      <div className="booked-row"><dt>Your local time</dt><dd>{confirmation.local}</dd></div>
                    ) : null}
                    <div className="booked-row"><dt>Invitation sent to</dt><dd>{confirmation.email}</dd></div>
                    <div className="booked-row"><dt>Booking reference</dt><dd className="booked-ref">{confirmation.reference}</dd></div>
                  </dl>
                  <p className="book-help">
                    Accept the invitation to add the demo to your calendar. Not in your inbox within a few minutes? Check your junk or spam folder, or email{' '}
                    <a className="book-link" href={MAILTO}>{CONTACT}</a> with your reference. To change the time, reply to the invitation.
                  </p>
                  <div className="book-actions">
                    <Link className="btn btn-ghost" to="/interactive-tour">Explore the interactive tour</Link>
                    <Link className="btn btn-ghost" to="/">Back to home</Link>
                  </div>
                </div>
              ) : null}

              {stage === 'pending' && pending ? (
                <div className="book-success is-on" ref={resultRef} role="status" tabIndex={-1}>
                  <span className="ok" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 10.5v6" />
                      <path d="M12 7.5h.01" />
                    </svg>
                  </span>
                  <h2 className="h2">We’re finalising your booking.</h2>
                  <p className="book-lead">
                    {pending.message || `Your Teams invitation should arrive within a few minutes. If it doesn't, email ${CONTACT}.`}
                  </p>
                  <p className="book-help">
                    Reference <b>{pending.reference || '—'}</b>
                  </p>
                </div>
              ) : null}

              {stage === 'unavailable' ? (
                <div className="book-success is-on" ref={resultRef} role="status" tabIndex={-1}>
                  <span className="ok" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 10.5v6" />
                      <path d="M12 7.5h.01" />
                    </svg>
                  </span>
                  <h2 className="h2">Online scheduling is temporarily unavailable.</h2>
                  <p className="book-lead">
                    No demo has been booked. To arrange one, please email{' '}
                    <a className="book-link" href={MAILTO}>{CONTACT}</a>.
                  </p>
                  <div className="book-actions">
                    <a className="btn btn-primary" href={MAILTO}>Email {CONTACT}</a>
                    <button className="btn btn-ghost" type="button" onClick={() => setStage('questions')}>
                      Back to the form
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <aside className="book-aside">
              <div>
                <h2 className="h3">What to expect</h2>
                <ul className="book-expect">
                  {EXPECT.map(([Icon, text]) => (
                    <li key={text}>
                      <Icon aria-hidden="true" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="book-watch">
                <span className="eyebrow">Prefer a quick look first?</span>
                <p>Watch the email-to-ERP workflow and see where human review fits into the process.</p>
                <Link className="book-link book-watch-btn" to={tourPath}>
                  <Play aria-hidden="true" /> Watch It Work
                </Link>
              </div>
              <p className="book-reach">
                If you are unable to contact us, email <a className="book-link" href={MAILTO}>{CONTACT}</a>.
              </p>
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
