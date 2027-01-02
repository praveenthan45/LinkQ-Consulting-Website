import 'dotenv/config';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { prepareDailyInsightsBatch } from './insights-engine.js';

process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ||
  'postgresql://linkq:local_development_only@127.0.0.1:54329/linkq_test?schema=public';
if (!new URL(process.env.DATABASE_URL).pathname.endsWith('_test')) {
  throw new Error('Tests require a dedicated database whose name ends in _test.');
}

const { createApp } = await import('./app.js');
const { db } = await import('./db.js');
const {
  getDynamicInsightImage,
  getDynamicInsights,
  hasDynamicInsight,
  refreshDailyInsights,
} = await import('./insights.js');

const createdSlugs: string[] = [];

function makeFederalRegisterBodyHtml(topicLabel: string) {
  return `
    <div class="supplemental-info">
      <h1>SUPPLEMENTARY INFORMATION:</h1>
      <h2>Overview</h2>
      <p>This ${topicLabel} review describes practical recordkeeping expectations for manufacturers, distributors, and importers participating in cross-border supply reviews. Different product engineering and plant teams can approve separate technical revisions at different times, leaving an organization with multiple active versions of the same specification sheet. Each organization is encouraged to document approved product baselines, assign a clearly accountable quality owner, review active supplier declarations, and maintain versioned inspection logs ready for partner verification.</p>
      <h2>Proposed actions</h2>
      <p>Respondents are invited to describe how production facilities validate equipment calibration, maintain material traceability across multiple supplier tiers, and connect approved product designs to shop-floor work instructions and finished-goods packaging files. The agency is also asking how businesses communicate approved specification revisions to external contract manufacturers, third-party warehouse operators, and commercial logistics partners before changing ongoing production runs or shipping procedures across domestic and export channels.</p>
    </div>
  `;
}

function buildMockFetcher(publicationDate: string, docNumber = '2026-99901') {
  const htmlUrl = `https://www.federalregister.gov/documents/${publicationDate.replaceAll('-', '/')}/${docNumber}/manufacturing-qa`;
  const bodyHtmlUrl = `https://www.federalregister.gov/documents/full_text/html/${publicationDate.replaceAll('-', '/')}/${docNumber}.html`;

  return vi.fn<typeof fetch>(async (input) => {
    const url = String(input);
    if (url.startsWith('https://www.federalregister.gov/api/v1/documents.json')) {
      const parsedUrl = new URL(url);
      const earliest = parsedUrl.searchParams.get('conditions[publication_date][gte]') ?? '';
      const term = parsedUrl.searchParams.get('conditions[term]') ?? '';
      if (term === 'manufacturing' && earliest <= publicationDate) {
        return new Response(
          JSON.stringify({
            results: [
              {
                document_number: docNumber,
                title: 'Manufacturing Production and Industrial Readiness Review',
                abstract:
                  'Notice requesting comments on manufacturing quality documentation and verification workflows.',
                publication_date: publicationDate,
                html_url: htmlUrl,
                body_html_url: bodyHtmlUrl,
              },
            ],
          }),
          { status: 200 },
        );
      }
      return Response.json({ count: 0 });
    }
    if (url === `https://www.federalregister.gov/api/v1/documents/${docNumber}.json`) {
      return new Response(
        JSON.stringify({
          document_number: docNumber,
          title: 'Manufacturing Production and Industrial Readiness Review',
          abstract:
            'Notice requesting comments on manufacturing quality documentation and verification workflows.',
          publication_date: publicationDate,
          html_url: htmlUrl,
          body_html_url: bodyHtmlUrl,
          type: 'Notice',
          action: 'Notice; request for comments.',
          dates: 'Comments due within 60 days.',
          agencies: [{ name: 'Department of Commerce' }],
        }),
        { status: 200 },
      );
    }
    if (url === bodyHtmlUrl) {
      return new Response(makeFederalRegisterBodyHtml('manufacturing'), { status: 200 });
    }
    if (url.startsWith('https://api.openverse.org/')) {
      return new Response(JSON.stringify({ results: [] }), { status: 200 });
    }
    return new Response('Not found', { status: 404 });
  });
}

describe('Automatic Insights publishing engine', () => {
  it('widens lookback from 3 days to 7 days when recent dates have no matches and generates SVG covers when Openverse is empty', async () => {
    const targetDate = '2099-06-15';
    const olderNoticeDate = '2099-06-10';
    const fetcher = buildMockFetcher(olderNoticeDate, '2099-77701');

    const result = await prepareDailyInsightsBatch({
      date: targetDate,
      existingArticles: [],
      fetcher,
      imageMode: 'api',
      logger: { info: () => undefined, warn: () => undefined },
    });

    expect(result.posts).toHaveLength(1);
    const [{ article, coverLarge, coverSmall }] = result.posts;
    expect(article.slug).toBe('source-fr-2099-77701');
    expect(article.date).toBe(targetDate);
    expect(article.image).toBe('api:source-fr-2099-77701');
    expect(coverLarge.byteLength).toBeGreaterThan(100);
    expect(coverSmall.byteLength).toBeGreaterThan(100);
    expect(article.sections.length).toBeGreaterThanOrEqual(5);
  });

  it('skips publishing cleanly when the India date already has published posts', async () => {
    const result = await prepareDailyInsightsBatch({
      date: '2099-06-15',
      existingArticles: [{ slug: 'existing', title: 'Existing', date: '2099-06-15' }],
    });
    expect(result.skippedReason).toBe('already_published');
    expect(result.posts).toHaveLength(0);
  });

  it('publishes a distinct federal notice even when its official title matches an older post', async () => {
    const title = 'Manufacturing Production and Industrial Readiness Review';
    const result = await prepareDailyInsightsBatch({
      date: '2099-06-15',
      existingArticles: [{ slug: 'source-fr-2099-77700', title, date: '2099-06-13' }],
      fetcher: buildMockFetcher('2099-06-14', '2099-77701'),
      skipCovers: true,
    });

    expect(result.posts.map(({ article }) => [article.slug, article.title])).toEqual([
      ['source-fr-2099-77701', `${title} (FR Doc. 2099-77701)`],
    ]);
  });
});

describe('Automatic Insights PostgreSQL persistence & HTTP API', () => {
  beforeAll(async () => {
    await db.$queryRaw`SELECT 1`;
  });

  afterAll(async () => {
    if (createdSlugs.length) {
      await db.publishedInsight.deleteMany({ where: { slug: { in: createdSlugs } } });
    }
    await db.$disconnect();
  });

  it('auto-publishes daily insights into PostgreSQL and serves them via /api/insights and /api/insights/:slug/image', async () => {
    const testDate = '2099-12-30';
    const docNumber = '2099-88801';
    const expectedSlug = `source-fr-${docNumber}`;
    createdSlugs.push(expectedSlug);
    await db.publishedInsight.deleteMany({ where: { slug: expectedSlug } });

    const fetcher = buildMockFetcher('2099-12-29', docNumber);
    const now = new Date(`${testDate}T04:00:00Z`);

    await refreshDailyInsights({
      now,
      fetcher,
      logger: { info: () => undefined, warn: () => undefined },
    });

    // Idempotent second run on the same India date skips duplicate work
    const callsAfterFirstRun = fetcher.mock.calls.length;
    await refreshDailyInsights({
      now,
      fetcher,
      logger: { info: () => undefined, warn: () => undefined },
    });
    expect(fetcher.mock.calls.length).toBe(callsAfterFirstRun);

    expect(await hasDynamicInsight(expectedSlug)).toBe(true);
    const listing = await getDynamicInsights();
    expect(listing.insights.some((item) => item.slug === expectedSlug && item.date === testDate)).toBe(
      true,
    );

    const largeCover = await getDynamicInsightImage(expectedSlug, 'large');
    const smallCover = await getDynamicInsightImage(expectedSlug, 'small');
    expect(largeCover?.byteLength).toBeGreaterThan(100);
    expect(smallCover?.byteLength).toBeGreaterThan(100);

    const app = createApp();
    const listRes = await request(app).get('/api/insights');
    expect(listRes.status).toBe(200);
    expect(
      listRes.body.insights.some((item: { slug: string }) => item.slug === expectedSlug),
    ).toBe(true);

    const imgRes = await request(app).get(`/api/insights/${expectedSlug}/image?size=small`);
    expect(imgRes.status).toBe(200);
    expect(imgRes.headers['content-type']).toContain('image/webp');
    expect(imgRes.body.byteLength).toBeGreaterThan(100);

    const missingImg = await request(app).get('/api/insights/missing-insight-slug/image');
    expect(missingImg.status).toBe(404);
  });
});
