import { ArrowDown, ArrowUp } from 'lucide-react';
import { samplePortfolio } from '../content/investor-showcase';

const ventures = samplePortfolio.flatMap((group) => group.ventures);
const sampleFunding = ventures.reduce((total, venture) => total + venture.amountUsdMillions, 0);
const followOnCount = ventures.filter((venture) => venture.status === 'Follow-on review').length;
const sampleMetrics = [
  { label: 'Portfolio ventures', value: ventures.length },
  { label: 'Illustrative funding', value: `$${sampleFunding}M` },
  { label: 'Markets represented', value: new Set(ventures.map((venture) => venture.market)).size },
  { label: 'Industry groups', value: samplePortfolio.length },
  { label: 'Follow-on examples', value: followOnCount },
];

export function InvestorShowcase() {
  return (
    <>
      <section className="investor-snapshot section" aria-labelledby="investor-overview">
        <div className="container">
          <div className="investor-sample-heading">
            <h2 id="investor-overview">Investment overview</h2>
            <p>The portfolio ventures and funding figures are illustrative.</p>
          </div>
          <dl className="investor-metrics">
            {sampleMetrics.map((metric) => (
              <div key={metric.label}>
                <dt>{metric.label}</dt>
                <dd>{metric.value}</dd>
              </div>
            ))}
          </dl>
          <nav className="investor-jump-links" aria-label="Investor page sections">
            <a href="#investment-portfolio">Portfolio <ArrowDown size={16} aria-hidden="true" /></a>
            <a href="#investor-profiles">Investor profiles <ArrowUp size={16} aria-hidden="true" /></a>
          </nav>
        </div>
      </section>

      <section className="investor-portfolio section" aria-labelledby="investment-portfolio">
        <div className="container">
          <div className="investor-sample-heading">
            <h2 id="investment-portfolio">Portfolio</h2>
            <p>Explore funding stages, operating milestones, and follow-on reviews across six ventures.</p>
          </div>
          <div className="investor-portfolio-groups">
            {samplePortfolio.map((group) => (
              <section className="investor-portfolio-group" key={group.id} aria-labelledby={`portfolio-${group.id}`}>
                <div className="investor-group-heading">
                  <h3 id={`portfolio-${group.id}`}>{group.title}</h3>
                  <p>{group.description}</p>
                </div>
                <div className="investor-portfolio-grid">
                  {group.ventures.map((venture) => (
                    <article className="investor-venture" key={venture.name}>
                      <div className="investor-venture-summary">
                        <div className="investor-sample-identity">
                          <span className="investor-sample-monogram" aria-hidden="true">{venture.initials}</span>
                          <div>
                            <h4>{venture.name}</h4>
                            <p className="investor-venture-amount">${venture.amountUsdMillions}M · {venture.round}</p>
                          </div>
                        </div>
                        <dl className="investor-venture-facts">
                          <div><dt>Funding year</dt><dd>{venture.year}</dd></div>
                          <div><dt>Location</dt><dd>{venture.location}</dd></div>
                          <div><dt>Status</dt><dd><span>{venture.status}</span></dd></div>
                        </dl>
                      </div>
                      <div className="investor-venture-story">
                        <p>{venture.description}</p>
                        <p className="investor-venture-milestone"><strong>Example milestone</strong>{venture.milestone}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
