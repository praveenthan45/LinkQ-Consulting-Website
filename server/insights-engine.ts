import { z } from 'zod';
import { insightTitleKey, type InsightArticleData } from '../shared/insights.js';
import { generateInsightFallback } from './insights-fallback.js';
import { createInsightCover, insightImageFingerprint } from './insights-images.js';
import { collectPhoto } from './insights-media.js';
import { expandSourceNotice } from './insights-source.js';

export const insightTopics = [
  {
    term: 'manufacturing',
    photoQuery: 'assembly line',
    headline: /manufacturing|industrial production|factory/i,
    service: 'manufacturing-consulting',
    category: 'Industry Trends',
  },
  {
    term: 'supply chain',
    photoQuery: 'container port',
    headline: /supply chain|freight|logistics|cargo/i,
    service: 'supply-chain-operations',
    category: 'Operations & Supply Chain',
  },
  {
    term: 'artificial intelligence',
    photoQuery: 'server rack',
    headline: /artificial intelligence|machine learning|automated decision/i,
    service: 'data-analytics-ai',
    category: 'Technology & AI',
  },
  {
    term: 'food labeling',
    photoQuery: 'supermarket shelves',
    headline: /food label|nutrition label|consumer product|food packaging/i,
    service: 'fmcg-consulting',
    category: 'Industry Trends',
  },
  {
    term: 'education technology',
    photoQuery: 'computer lab',
    headline: /education technology|educational technology|digital learning|education data/i,
    service: 'education-consulting',
    category: 'Industry Trends',
  },
] as const;

export type InsightTopic = (typeof insightTopics)[number];

const sourceItem = z.object({
  document_number: z.string().regex(/^[A-Za-z0-9-]+$/),
  title: z.string().trim().min(1).max(350),
  abstract: z.string().trim().nullish(),
  publication_date: z.iso.date(),
  html_url: z.url().refine((value) => {
    const url = new URL(value);
    return url.origin === 'https://www.federalregister.gov' && url.pathname.startsWith('/documents/');
  }),
});

const sourceListing = z.union([
  z.object({ results: z.array(z.unknown()) }),
  z.object({ count: z.literal(0) }).transform(() => ({ results: [] })),
]);

export function getIndiaDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
}

function earliestDate(date: string, lookbackDays: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) - lookbackDays * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

async function collectTopic(
  topic: InsightTopic,
  {
    date,
    earliest,
    perPage,
    fetcher,
  }: { date: string; earliest: string; perPage: number; fetcher: typeof fetch },
) {
  const url = new URL('https://www.federalregister.gov/api/v1/documents.json');
  url.search = new URLSearchParams({
    per_page: String(perPage),
    order: 'newest',
    'conditions[term]': topic.term,
    'conditions[publication_date][gte]': earliest,
    'conditions[publication_date][lte]': date,
  }).toString();
  for (const field of Object.keys(sourceItem.shape)) url.searchParams.append('fields[]', field);
  const response = await fetcher(url, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`Federal Register request returned ${response.status}`);
  const { results } = sourceListing.parse(await response.json());
  return results.flatMap((item) => {
    const result = sourceItem.safeParse(item);
    if (!result.success || result.data.publication_date < earliest || result.data.publication_date > date) {
      return [];
    }
    if (!topic.headline.test(result.data.title)) return [];
    return [{ topic, item: result.data }];
  });
}

function baseArticle(topic: InsightTopic, date: string) {
  return {
    date,
    category: topic.category,
    image: '',
    imageAlt: '',
    relatedServices: [topic.service],
    relatedArticles: [],
  };
}

export interface PreparedInsightPost {
  article: InsightArticleData;
  coverLarge: Buffer;
  coverSmall: Buffer;
}

export interface PrepareDailyInsightsOptions {
  date: string;
  existingArticles: readonly Pick<
    InsightArticleData,
    'slug' | 'title' | 'date' | 'source' | 'sources' | 'imageCredit'
  >[];
  existingThumbnails?: readonly Buffer[];
  geminiApiKey?: string;
  imageMode?: 'api' | 'disk';
  skipCovers?: boolean;
  fetcher?: typeof fetch;
  logger?: Pick<Console, 'info' | 'warn'>;
}

export interface PrepareDailyInsightsResult {
  posts: PreparedInsightPost[];
  allSourcesFailed: boolean;
  skippedReason?: 'already_published' | 'no_eligible_sources';
}

export async function prepareDailyInsightsBatch({
  date,
  existingArticles,
  existingThumbnails = [],
  geminiApiKey,
  imageMode = 'api',
  skipCovers = false,
  fetcher = fetch,
  logger = console,
}: PrepareDailyInsightsOptions): Promise<PrepareDailyInsightsResult> {
  if (existingArticles.some((article) => article.date === date)) {
    return { posts: [], allSourcesFailed: false, skippedReason: 'already_published' };
  }

  const seenSlugs = new Set(existingArticles.map((article) => article.slug));
  const seenTitles = new Set(existingArticles.map(({ title }) => insightTitleKey(title)));
  const seenUrls = new Set(
    existingArticles.flatMap((article) => [
      ...(article.source?.url ? [article.source.url] : []),
      ...(article.sources?.map((source) => source.url) ?? []),
    ]),
  );

  const selectedPosts: { article: InsightArticleData; topic: InsightTopic }[] = [];
  let allSourcesFailed = false;

  async function trySourceWindow(lookbackDays: number, perPage: number) {
    const earliest = earliestDate(date, lookbackDays);
    const batches = await Promise.allSettled(
      insightTopics.map((topic) => collectTopic(topic, { date, earliest, perPage, fetcher })),
    );
    allSourcesFailed = batches.every((batch) => batch.status === 'rejected');
    const candidates = batches
      .flatMap((batch, index) => {
        if (batch.status === 'fulfilled') return batch.value;
        logger.warn(`Source query failed for ${insightTopics[index].term}: ${batch.reason}`);
        return [];
      })
      .sort((a, b) => b.item.publication_date.localeCompare(a.item.publication_date));

    let sourceAttempts = 0;
    for (const { topic, item } of candidates) {
      const slug = `source-fr-${item.document_number.toLowerCase()}`;
      if (seenSlugs.has(slug) || seenUrls.has(item.html_url)) continue;
      const title = seenTitles.has(insightTitleKey(item.title))
        ? `${item.title} (FR Doc. ${item.document_number})`
        : item.title;
      const titleKey = insightTitleKey(title);
      if (seenTitles.has(titleKey)) continue;
      if (sourceAttempts >= 6) break;
      sourceAttempts++;
      seenSlugs.add(slug);
      seenUrls.add(item.html_url);
      try {
        const content = await expandSourceNotice(item.document_number, topic.term, fetcher);
        seenTitles.add(titleKey);
        selectedPosts.push({
          topic,
          article: {
            ...baseArticle(topic, date),
            slug,
            title,
            ...content,
          },
        });
        if (selectedPosts.length === 3) break;
      } catch (error) {
        logger.warn(
          `Skipping incomplete source ${item.document_number}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  }

  // Pass 1: standard 3-day Federal Register window.
  await trySourceWindow(3, 12);

  // Pass 2: widen to 7 days when recent weekends or holidays leave 0 new matches.
  if (!selectedPosts.length && !allSourcesFailed) {
    await trySourceWindow(7, 20);
  }

  // Pass 3: Try AI, then older unpublished notices if AI is unavailable or cannot produce a draft.
  let aiFailure: unknown;
  if (!selectedPosts.length) {
    const apiKey = geminiApiKey?.trim();
    if (apiKey) {
      logger.info(
        allSourcesFailed
          ? 'All source lookups failed. Preparing evergreen AI-written guidance.'
          : 'No eligible source notices. Preparing evergreen AI-written guidance.',
      );
      const day = Math.floor(Date.parse(date) / 86_400_000);
      const selected = [
        insightTopics[day % insightTopics.length],
        insightTopics[(day + 1) % insightTopics.length],
      ];
      const drafts = await generateInsightFallback(
        apiKey,
        selected.map(({ term }) => term),
        existingArticles.map(({ title }) => title),
        fetcher,
        logger,
      ).catch((error: unknown) => {
        aiFailure = error;
        logger.warn('AI Insights fallback failed. Checking the wider source window.', error);
        return [];
      });
      for (const { topicIndex, draft } of drafts) {
        const topic = selected[topicIndex];
        const slug = `ai-industry-${date}-${topicIndex + 1}`;
        if (seenSlugs.has(slug)) continue;
        seenSlugs.add(slug);
        selectedPosts.push({
          topic,
          article: {
            ...baseArticle(topic, date),
            ...draft,
            slug,
            readTime: '2 min read',
            aiGenerated: true,
          },
        });
      }
    }
    if (!selectedPosts.length && !allSourcesFailed) {
      await trySourceWindow(14, 24);
    }
  }

  if (!selectedPosts.length) {
    if (aiFailure) throw aiFailure;
    if (allSourcesFailed && !geminiApiKey?.trim()) {
      throw new Error('All Federal Register lookups failed and GEMINI_API_KEY is unavailable.');
    }
    return { posts: [], allSourcesFailed, skippedReason: 'no_eligible_sources' };
  }

  if (skipCovers) {
    return {
      posts: selectedPosts.map(({ article }) => ({
        article: {
          ...article,
          image: imageMode === 'api' ? `api:${article.slug}` : `daily-insights/${article.slug}`,
          imageAlt: `Illustration for ${article.title}`,
        },
        coverLarge: Buffer.alloc(0),
        coverSmall: Buffer.alloc(0),
      })),
      allSourcesFailed,
    };
  }

  const usedPhotos = new Set(
    existingArticles.flatMap(({ imageCredit }) => (imageCredit ? [imageCredit.url] : [])),
  );
  const fingerprints = new Set<bigint>();
  for (const thumbnail of existingThumbnails) {
    try {
      fingerprints.add(await insightImageFingerprint(thumbnail));
    } catch {
      // Ignore corrupt or non-image buffers when seeding duplicate-image fingerprints.
    }
  }

  const prepared: PreparedInsightPost[] = [];
  for (const { article, topic } of selectedPosts) {
    const photo = await collectPhoto(topic.photoQuery, usedPhotos, fingerprints, fetcher).catch(
      (error: unknown) => {
        logger.warn(`Using a custom cover for ${article.slug}: ${error}`);
        return undefined;
      },
    );
    const cover = photo ?? (await createInsightCover(article.slug, article.title, article.category));
    const image = imageMode === 'api' ? `api:${article.slug}` : `daily-insights/${article.slug}`;
    const updatedArticle: InsightArticleData = {
      ...article,
      image,
      imageAlt: photo?.credit.title ?? `Illustration for ${article.title}`,
      ...(photo ? { imageCredit: photo.credit } : {}),
    };
    prepared.push({
      article: updatedArticle,
      coverLarge: cover.large,
      coverSmall: cover.small,
    });
  }

  return { posts: prepared, allSourcesFailed };
}
