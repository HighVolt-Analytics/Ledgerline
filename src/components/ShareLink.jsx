import { shareMeta } from '../lib/share';

export default function ShareLink({ hash, label, className = '' }) {
  const meta = shareMeta(hash);
  return (
    <a
      className={['share-link', className].filter(Boolean).join(' ')}
      data-share-key={meta.key}
      data-share-landing={meta.landing}
      href={meta.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Share ${label}`}
      onClick={(event) => event.stopPropagation()}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="M8.59 13.51 15.42 17.49" />
        <path d="M15.41 6.51 8.59 10.49" />
      </svg>
    </a>
  );
}
