import { lazy, Suspense } from 'react';
import { externalLinks } from '../../data/navigation';
import { presenceMapDots, presenceOffices } from '../../data/offices';

// The map data is large, so it loads separately from the homepage.
const WorldMap = lazy(() => import('../ui/WorldMap').then((module) => ({ default: module.WorldMap })));

export default function TeamSection() {
  return (
    <section className="fh-band fh-team" id="team">
      <div className="fh-wrap">
        <div className="fh-team-head">
          <div>
            <p className="fh-kicker">Team</p>
            <h2 className="fh-h2">Founder-led. Globally distributed.</h2>
          </div>
          <div>
            <p className="fh-team-proof">
              <span>Tested by Accountants.</span> <span>Purpose built product for bookkeeping.</span>
            </p>
            <p className="fh-lead">
              A team of IITians, Chartered Accountants and industry process-automation experts. Startup velocity, with
              enterprise rigour.
            </p>
            <a className="fh-btn fh-team-link" href={externalLinks.website} target="_blank" rel="noopener noreferrer">
              Website
            </a>
          </div>
        </div>

        <div className="fh-presence">
          <h3>One global team. Close to yours.</h3>
          <p>Connect with us across continents globally.</p>
          <div className="fh-presence-map">
            <Suspense fallback={null}>
              <WorldMap dots={presenceMapDots} lineColor="#2f7de1" className="aspect-[2/1]" />
            </Suspense>
          </div>
          <ul className="fh-offices">
            {presenceOffices.map((office) => (
              <li key={office.city}>
                <h4>{office.city}</h4>
                <p className="name">{office.name}</p>
                <p>{office.addr}</p>
                {office.contact.map((info) => (
                  <a key={info} href={info.includes('@') ? `mailto:${info}` : `tel:${info.replace(/\s/g, '')}`}>
                    {info}
                  </a>
                ))}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
