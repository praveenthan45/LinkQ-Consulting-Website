import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { investorUpdatesSchema, type InvestorUpdates } from '../../shared/investor-updates';
import { Breadcrumb, PageHero } from '../components/Common';
import { CTA } from '../components/Layout';
import { industries } from '../content/industries';
import { investorProfiles, wealthSnapshotDate, wealthSource } from '../content/investors';
import { InvestorPerspectives } from './InvestorPerspectives';
import { InvestorShowcase } from './InvestorShowcase';
import './investor.css';

const industryBySlug = new Map(industries.map((industry) => [industry.slug, industry]));
const investorDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' });
const wealthAmount = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const wealthScope = { individual: '', family: ' with family', siblings: ' with siblings' };

export function Investor() {
  const [updates, setUpdates] = useState(new Map<string, InvestorUpdates['investors'][number]>());

  useEffect(() => {
    const controller = new AbortController();
    async function loadUpdates() {
      try {
        const response = await fetch('/api/investor-updates', { signal: controller.signal });
        if (!response.ok) return;
        const { investors } = investorUpdatesSchema.parse(await response.json());
        if (!controller.signal.aborted && investors.length > 0) {
          setUpdates(new Map(investors.map((investor) => [investor.slug, investor])));
        }
      } catch {
        // Keep the figures already visible when the feed is unavailable.
      }
    }
    void loadUpdates();
    const timer = window.setInterval(() => void loadUpdates(), 15 * 60 * 1000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <>
      <PageHero
        eyebrow="Investor profiles"
        title="Investors in India and Tamil Nadu"
        description="Meet five Indian business leaders, starting with Tamil Nadu, and explore how their companies invest in Indian industries."
        image="investor-hero-india"
        alt="Two professionals review investment charts overlooking a manufacturing floor"
        className="investor-hero"
        edgeBreadcrumb={<Breadcrumb label="Investor" />}
      />
      <section className="investor-directory section" aria-labelledby="investor-profiles">
        <div className="container">
          <div className="investor-directory-heading">
            <h2 id="investor-profiles">Indian business leaders and their investments</h2>
            <p>
              Forbes net worth estimates are shown in US dollars with their source date.
              Each deal identifies the investing company and its reported value or commitment.
            </p>
          </div>
          <div className="investor-list">
            {investorProfiles.map((profile) => {
              const update = updates.get(profile.slug);
              const netWorth = update?.netWorth;
              const asOf = netWorth?.asOf ?? wealthSnapshotDate;
              const investments = update?.investments;
              return (
                <article key={profile.slug} className="investor-profile" aria-labelledby={profile.slug}>
                  <figure className="investor-portrait">
                    <img
                      className={`investor-portrait-image investor-portrait-${profile.slug}`}
                      src={`/images/investors/${profile.slug}.webp`}
                      alt={profile.name}
                      width={profile.photo.width}
                      height={profile.photo.height}
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption>
                      <a href={profile.photo.sourceUrl}>{profile.photo.author}</a>
                      {profile.photo.license && (
                        <> · <a href={profile.photo.license.url}>{profile.photo.license.label}</a></>
                      )}
                      {' · adapted for display'}
                    </figcaption>
                  </figure>
                  <div className="investor-profile-copy">
                    <p className="eyebrow">{profile.market} · {profile.industry}</p>
                    <h3 id={profile.slug}>{profile.name}</h3>
                    <p className="investor-bio">{profile.description}</p>
                    <ul className="investor-profile-industries" role="list" aria-label="Related LinkQ industries">
                      {profile.industrySlugs.map((slug) => {
                        const sector = industryBySlug.get(slug);
                        return sector && (
                          <li key={slug}>
                            <Link to={`/industries/${slug}`}>{sector.name}</Link>
                          </li>
                        );
                      })}
                    </ul>
                    <dl className="investor-facts">
                      <dt>
                        Estimated net worth · <a href={netWorth?.sourceUrl ?? wealthSource}>Forbes</a>
                        {' · '}<time dateTime={asOf}>{investorDate.format(new Date(asOf))}</time>
                      </dt>
                      <dd>
                        {netWorth ? `$${wealthAmount.format(netWorth.usdBillions)} billion${wealthScope[netWorth.scope]}` : profile.netWorth}
                      </dd>
                    </dl>
                    <h4 className="investor-deals-heading">
                      Selected investments and acquisitions
                      {investments && (
                        <small> · <time dateTime={investments.asOf}>{investorDate.format(new Date(investments.asOf))}</time></small>
                      )}
                    </h4>
                    <ul className="investor-deals" role="list">
                      {(investments?.deals ?? profile.deals).map((deal) => (
                        <li key={deal.company}>
                          <h5>{deal.company}</h5>
                          <p className="investor-deal-amount">{deal.amount}</p>
                          <p className="investor-deal-detail">
                            <strong>{deal.investor}</strong>
                            <span>{deal.detail}</span>
                          </p>
                          <a className="investor-source" href={deal.url} aria-label={`Deal source for ${deal.company}`}>
                            Deal source <ArrowUpRight aria-hidden="true" size={16} />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <InvestorShowcase />
      <InvestorPerspectives investors={investorProfiles} />
      <CTA />
    </>
  );
}
