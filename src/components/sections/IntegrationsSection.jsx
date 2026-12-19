import { integrations } from '../../data/sections';
import { integrationLogoMap } from '../../data/integrationLogos';

const CLOUD_ROWS = [
  ['MYOB', 'Xero', 'QuickBooks', 'Tally', 'NetSuite'],
  ['Zoho', 'Stripe Connect', 'WhatsApp', 'Viber', 'Microsoft 365', 'SAP'],
  ['Google Drive', 'Slack', 'Oracle', 'Zapier', 'Plaid'],
];

const INTEGRATION_POINTS = [
  'Email to ERP in 3 clicks.',
  'Built to support Bookkeepers.',
  'Institutional grade security.',
  'Data Residency in your country.',
  'Your data, your control.',
];

function IntegrationTile({ name }) {
  const logo = integrationLogoMap[name];

  return (
    <div className="integration-tile" title={name}>
      <div className="integration-tile-logo-wrap">
        <div
          className="integration-tile-logo"
          role="img"
          aria-label={name}
          dangerouslySetInnerHTML={{ __html: logo }}
        />
      </div>
    </div>
  );
}

function IntegrationCloud() {
  return (
    <div className="integration-cloud-wrap">
      <div className="integration-cloud" aria-label="Supported integrations">
        {CLOUD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="integration-cloud-row">
            {row.map((name) => (
              <IntegrationTile key={name} name={name} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function IntegrationMarquee() {
  const loop = [integrations, integrations];

  return (
    <div className="integration-marquee" aria-label="Supported integrations">
      <div className="integration-track">
        {loop.map((group, groupIndex) => (
          <div
            key={groupIndex}
            className="integration-track-group"
            aria-hidden={groupIndex > 0 ? true : undefined}
          >
            {group.map((name) => (
              <IntegrationTile key={`${groupIndex}-${name}`} name={name} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function IntegrationsSection({ variant = 'cloud' }) {
  if (variant === 'marquee') {
    return (
      <section id="integrations" className="s dark">
        <div className="wrap">
          <p className="eyebrow">Integrations</p>
          <h2 className="h2">Seamless integrations for your financial workflow</h2>
          <p className="lead">
            Sync payments, banking, and accounting tools to automate your workflow and keep your financial
            data accurate and up to date.
          </p>
          <ol className="integration-points">
            {INTEGRATION_POINTS.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ol>
        </div>
        <IntegrationMarquee />
      </section>
    );
  }

  return (
    <section id="integrations" className="s dark">
      <div className="wrap">
        <div className="integrations-layout" data-share="integrations" data-share-label="Seamless integrations">
          <div>
            <p className="eyebrow">Integrations</p>
            <h2 className="h2">Seamless integrations for your financial workflow</h2>
            <p className="lead">
              Sync payments, banking, and accounting tools to automate your workflow and keep your financial
              data accurate and up to date.
            </p>
          </div>

          <div className="integration-cloud-column">
            <IntegrationCloud />
          </div>
        </div>
      </div>
    </section>
  );
}
