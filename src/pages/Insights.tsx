import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { getInsightCardTitle, useInsights } from '../content/insights';
import { Breadcrumb, PageHero, SectionTitle, Photo, InsightCard } from '../components/Common';
import { CTA } from '../components/Layout';

const categories = [
  'All Perspectives',
  'Industry Trends',
  'Technology & AI',
  'Business Strategy',
  'Operations & Supply Chain',
  'Case Studies',
  'Research & Reports',
] as const;

export function Insights() {
  const { items: allInsights } = useInsights();
  const [selectedCategory, setSelectedCategory] = useState<string>('All Perspectives');
  const [searchQuery, setSearchQuery] = useState('');

  // Featured article is the latest/lead article
  const featuredArticle = allInsights[0];
  const isDefaultOverview = selectedCategory === 'All Perspectives' && !searchQuery.trim();

  // Filter articles based on category and search without repeating the featured article in the default overview
  const filteredArticles = allInsights.filter((a) => {
    if (isDefaultOverview && a.slug === featuredArticle.slug) return false;
    const matchesCategory =
      selectedCategory === 'All Perspectives' ||
      a.category === selectedCategory ||
      (selectedCategory === 'Insights' && true); // fallback for generic queries
    const matchesSearch = `${a.title} ${getInsightCardTitle(a)} ${a.summary} ${a.category}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <>
      <PageHero
        edgeBreadcrumb={<Breadcrumb label="Insights" />}
        eyebrow="IDEAS & PERSPECTIVES"
        image="insights-banner"
        alt="Business intelligence dashboards and performance analysis screens"
        title={
          <>
            Fresh thinking.
            <br />
            Practical perspectives.
          </>
        }
        description="Practical perspectives on strategy, technology, operations, and the evidence growing businesses need before wider industry collaboration."
      />

      {/* Featured Article Hero Highlight */}
      <section className="container featured-perspective-section">
        <SectionTitle
          eyebrow="FEATURED PERSPECTIVE"
          title="Lead research & current thinking."
        />
        <div className="featured-highlight-card">
          <div className="featured-highlight-media">
            <Photo name={featuredArticle.image} alt={featuredArticle.imageAlt} />
          </div>
          <div>
            <span
              style={{
                display: 'inline-block',
                background: 'var(--pale)',
                color: 'var(--accent)',
                padding: '4px 12px',
                fontSize: '0.8rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                borderRadius: 2,
                marginBottom: 16,
              }}
            >
              {featuredArticle.category}
            </span>
            <h2 style={{ fontSize: '1.5rem', lineHeight: 1.3, marginBottom: 24 }}>
              <Link to={`/insights/${featuredArticle.slug}`} style={{ color: 'inherit' }}>
                {getInsightCardTitle(featuredArticle)}
              </Link>
            </h2>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderTop: '1px solid var(--line)',
                paddingTop: 16,
              }}
            >
              <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                {featuredArticle.readTime} · Published{' '}
                {new Intl.DateTimeFormat('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  timeZone: 'UTC',
                }).format(new Date(`${featuredArticle.date}T00:00:00Z`))}
              </span>
              <Link
                to={`/insights/${featuredArticle.slug}`}
                className="button"
                style={{ paddingBlock: 8, fontSize: '0.85rem' }}
              >
                Read article
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar & Articles Section */}
      <section className="container" style={{ paddingBottom: 80 }}>
        <SectionTitle
          eyebrow="EXPLORE BY CATEGORY"
          title="All research & viewpoints."
        >
          Filter across our core thought leadership domains or search for specific operational
          topics.
        </SectionTitle>

        <div className="filter-bar" style={{ marginTop: 30 }}>
          <div className="filter-buttons" aria-label="Filter insights by category">
            {categories.map((c) => {
              const isActive =
                selectedCategory === c ||
                (c === 'All Perspectives' && selectedCategory === 'Insights');
              return (
                <button
                  key={c}
                  className={isActive ? 'active' : ''}
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(c)}
                >
                  {c}
                </button>
              );
            })}
          </div>

          <label className="search-field">
            <Search size={17} />
            <span className="sr-only">Search insights</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search perspectives"
            />
          </label>
        </div>

        <p className="sr-only" role="status">
          {filteredArticles.length} insights found
        </p>

        {/* Articles Grid */}
        <div className="insights-grid" style={{ marginTop: 35 }}>
          {filteredArticles.map((article) => (
            <InsightCard key={article.slug} article={article} />
          ))}
          {!filteredArticles.length && (
            <div className="empty-state">
              <h2>No matching perspectives</h2>
              <p>Try searching another keyword or reset the category filters to explore all topics.</p>
              <button
                className="button button-outline"
                style={{ marginTop: 20 }}
                onClick={() => {
                  setSelectedCategory('All Perspectives');
                  setSearchQuery('');
                }}
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>

      <CTA />
    </>
  );
}
