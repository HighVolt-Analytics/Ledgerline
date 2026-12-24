import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, CirclePlay, Sparkles } from 'lucide-react';
import Header from '../components/layout/Header';
import FeatureVideos from '../components/sections/FeatureVideos';
import VideoLibrary from '../components/sections/VideoLibrary';
import Logo from '../components/ui/Logo';
import { pactifyCaseStudy } from '../data/pactifyCaseStudy';
import { spectraCaseStudy } from '../data/spectraCaseStudy';

const caseStudies = [
  {
    company: spectraCaseStudy.company,
    sector: spectraCaseStudy.sector,
    image: spectraCaseStudy.heroImage,
    href: `/industries/${spectraCaseStudy.slug}`,
    metric: '1',
    metricLabel: 'invoice number traces the full shipment',
    headline: 'Scattered trade documents, posted as one audit-ready ledger entry.',
    blurb:
      'Email, scans, and multi-page PDFs get classified, matched on the commercial invoice, and posted — across languages, currencies, and countries.',
  },
  {
    company: pactifyCaseStudy.company,
    sector: pactifyCaseStudy.sector,
    image: pactifyCaseStudy.heroImage,
    href: `/industries/${pactifyCaseStudy.slug}`,
    metric: '1 hr',
    metricLabel: 'down from a 6–7 hour BAS review',
    headline: 'A quarterly invoice pile, finished in the time it takes to review.',
    blurb:
      'Invoice to Pay pulls 120–150 invoices from email and Slack, drafts the entries, and cut consultancy fees for the work by 50%.',
  },
];

const TABS = [
  { id: 'case-studies', label: 'Case studies', Icon: BookOpen },
  { id: 'videos', label: 'Videos', Icon: CirclePlay },
  { id: 'product-features', label: 'Product features', Icon: Sparkles },
];

export default function ResourcesPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((item) => item.id === params.get('tab'))?.id ?? 'case-studies';
  const openTab = (id) => setParams(id === 'case-studies' ? {} : { tab: id }, { replace: true });

  const onTabKeyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : TABS.length - 1;
    const next = TABS[(TABS.findIndex((item) => item.id === tab) + step) % TABS.length].id;
    openTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  useEffect(() => {
    document.body.classList.remove('qll-page');
    document.title = 'Resources — Quantum Ledger Line';
    // A link to a section, such as #interactive-demos, scrolls itself.
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
        <div className="mb-10">
          <p className="font-mono text-[12px] uppercase tracking-[0.28em] text-muted-foreground">
            Resources
          </p>
          <h1 className="mt-2 text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            Case studies and videos
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Stories from teams that moved documents and ledger posting onto Quantum Ledger Line,
            plus videos and interactive demos of the product.
          </p>
        </div>

        <div className="fh-res-tabs" role="tablist" aria-label="Resources" onKeyDown={onTabKeyDown}>
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              id={`tab-${id}`}
              type="button"
              role="tab"
              aria-selected={tab === id}
              aria-controls="resources-panel"
              tabIndex={tab === id ? 0 : -1}
              className={tab === id ? 'is-on' : ''}
              onClick={() => openTab(id)}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        <div id="resources-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === 'videos' ? (
            <VideoLibrary />
          ) : tab === 'product-features' ? (
            <FeatureVideos />
          ) : (
              <section aria-labelledby="case-studies-heading">
                <div className="mb-5 flex items-end justify-between gap-4">
                  <h2 id="case-studies-heading" className="text-lg font-medium tracking-tight text-foreground">
                    Case studies
                  </h2>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-foreground">Featured</p>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  {caseStudies.map((study) => (
                    <article key={study.href} className="study-card" data-share={study.company.toLowerCase()} data-share-label={study.company}>
                      <div className="study-card__media">
                        <img src={study.image} alt="" />
                        <div className="study-card__veil" aria-hidden />
                        <p className="study-card__company">
                          {study.company}
                          <span>{study.sector}</span>
                        </p>
                        <p className="study-card__metric">
                          <span>{study.metric}</span>
                          <span className="study-card__metric-label">{study.metricLabel}</span>
                        </p>
                      </div>

                      <div className="study-card__body">
                        <h3>{study.headline}</h3>
                        <p>{study.blurb}</p>
                        <Link className="study-cta" to={study.href}>
                          <span>
                            Read the {study.company} story
                            <ArrowRight aria-hidden="true" />
                          </span>
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
          )}
        </div>

        <div className="mt-10 flex items-center gap-3 text-sm text-muted-foreground">
          <Logo className="h-7 sm:h-8" />
          <span>Quantum Ledger Line resources</span>
        </div>
      </main>
    </div>
  );
}
