import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumb, PageHero } from '../components/Common';
import { CTA } from '../components/Layout';
import { industries } from '../content/industries';
import { investorProfiles, wealthSource } from '../content/investors';
import { InvestorPerspectives } from './InvestorPerspectives';
import { InvestorShowcase } from './InvestorShowcase';
import './investor.css';

const industryBySlug = new Map(industries.map((industry) => [industry.slug, industry]));
const featuredInvestorSlugs = new Set([
  'mukesh-ambani',
  'elon-musk',
  'jorge-paulo-lemann',
  'michael-milken',
  'rodolphe-saade',
]);
const featuredInvestors = investorProfiles.filter((profile) => featuredInvestorSlugs.has(profile.slug));

export function Investor() {
  return (
    <>
      <PageHero
        eyebrow="Investor profiles"
        title="Global investors in the market"
        description="Meet business leaders from India and around the world, and see how their companies invest across industries."
        image="investor-hero"
        alt="Two investment analysts review market charts in a boardroom overlooking a financial district"
        className="investor-hero"
        edgeBreadcrumb={<Breadcrumb label="Investor" />}
      />
      <section className="investor-directory section" aria-labelledby="investor-profiles">
        <div className="container">
          <div className="investor-directory-heading">
            <h2 id="investor-profiles">Investors from India and beyond</h2>
            <p>
              Net worth estimates in US dollars are from the{' '}
              <a href={wealthSource}>Forbes 2026 World’s Billionaires list</a> as of March 1, 2026.
              Deal values and currencies come from the cited announcements and reports.
            </p>
          </div>
          <div className="investor-list">
            {featuredInvestors.map((profile) => (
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
                    <a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(profile.photo.file)}`}>
                      {profile.photo.author}
                    </a>
                    {' · '}
                    <a href={profile.photo.licenseUrl}>{profile.photo.license}</a>
                    {' · resized and cropped for display'}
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
                      Estimated net worth
                      {profile.wealthSourceUrl && (
                        <> · <a href={profile.wealthSourceUrl}>Forbes profile</a></>
                      )}
                    </dt>
                    <dd>{profile.netWorth}</dd>
                  </dl>
                  <h4 className="investor-deals-heading">Selected investments and acquisitions</h4>
                  <ul className="investor-deals" role="list">
                    {profile.deals.map((deal) => (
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
            ))}
          </div>
        </div>
      </section>
      <InvestorShowcase />
      <InvestorPerspectives investors={featuredInvestors} />
      <CTA />
    </>
  );
}
