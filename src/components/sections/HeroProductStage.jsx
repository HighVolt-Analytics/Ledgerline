import { useState } from 'react';
import { Play } from 'lucide-react';
import { videos } from '../../data/videos';
import HeroArt from './HeroArt';

const ORDER = ['invoice-to-pay', 'invoice-to-cash', 'team-expenses', 'bank-to-books'];

const TABS = ORDER.map((slug) => videos.find((video) => video.slug === slug)).filter(Boolean);

export default function HeroProductStage() {
  const [slug, setSlug] = useState(TABS[0].slug);
  const current = TABS.find((video) => video.slug === slug) || TABS[0];
  const words = current.title.split(' ');
  const accent = words.pop();
  const lead = words.join(' ');

  return (
    <div className="fh-showcase">
      <div className="fh-glass" role="tablist" aria-label="Products">
        {TABS.map((video) => {
          const on = video.slug === current.slug;
          return (
            <button
              key={video.slug}
              type="button"
              role="tab"
              aria-selected={on}
              className={on ? 'is-on' : ''}
              onClick={() => setSlug(video.slug)}
            >
              {video.title}
            </button>
          );
        })}
      </div>
      <div className="fh-stage">
        <div className="fh-hero-video">
          <a
            className="fh-hero-poster"
            href={current.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Play ${current.title} on Trupeer (opens in a new tab)`}
          >
            <HeroArt slug={current.slug} />
            <span className="fh-hero-poster-title" aria-hidden="true">
              {lead} <em>{accent}</em>
            </span>
            <span className="fh-hero-poster-brand" aria-hidden="true">
              <img src="/ledgerlink-favicon.png" alt="" />
              Quantum Ledgerline
            </span>
            <span className="fh-video-play" aria-hidden="true">
              <Play size={22} fill="currentColor" strokeWidth={0} />
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
