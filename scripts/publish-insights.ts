import 'dotenv/config';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { insights, type InsightArticleData } from '../src/content/insights.js';
import { insightListingSchema } from '../shared/insights.js';
import {
  getIndiaDateString,
  prepareDailyInsightsBatch,
} from '../server/insights-engine.js';

const archive = new URL('../src/content/dailyInsights.json', import.meta.url);
const date = getIndiaDateString();
const dryRun = process.argv.includes('--dry-run');

async function readLiveInsights() {
  const url = process.env.INSIGHTS_LIVE_FEED_URL;
  if (!url) return [];
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return insightListingSchema.parse(await response.json()).insights;
  } catch (error) {
    console.warn('Live Insights feed unavailable. Continuing with the GitHub archive.', error);
    return [];
  }
}

async function publish() {
  const saved: InsightArticleData[] = JSON.parse(await readFile(archive, 'utf8'));
  const live = await readLiveInsights();
  const existingMap = new Map<string, InsightArticleData>();
  for (const article of [...saved, ...insights, ...live]) {
    existingMap.set(article.slug, article);
  }
  const existingArticles = [...existingMap.values()];

  const imageDirectory = new URL('../public/images/', import.meta.url);
  const existingThumbnails: Buffer[] = [];
  if (!dryRun) {
    for (const { image } of insights) {
      if (image.startsWith('api:')) continue;
      existingThumbnails.push(await readFile(new URL(`${image}-small.webp`, imageDirectory)));
    }
  }

  const result = await prepareDailyInsightsBatch({
    date,
    existingArticles,
    existingThumbnails,
    geminiApiKey: process.env.GEMINI_API_KEY,
    imageMode: 'disk',
    skipCovers: dryRun,
  });

  if (result.skippedReason === 'already_published') {
    console.log(`Already published a batch for ${date} (India time).`);
    return;
  }
  if (!result.posts.length) {
    throw new Error(`No Insights were prepared for ${date}. Check source availability and the Gemini fallback.`);
  }
  if (dryRun) {
    console.log(
      result.posts.map(({ article: { title, source, aiGenerated, date: postDate } }) => ({
        date: postDate,
        title,
        source: source?.url,
        aiGenerated,
      })),
    );
    return;
  }

  await mkdir(new URL('daily-insights/', imageDirectory), { recursive: true });
  for (const { article, coverLarge, coverSmall } of result.posts) {
    await writeFile(new URL(`${article.image}.webp`, imageDirectory), coverLarge);
    await writeFile(new URL(`${article.image}-small.webp`, imageDirectory), coverSmall);
  }
  const pending = new URL(`${archive.href}.tmp`);
  await writeFile(
    pending,
    `${JSON.stringify([...result.posts.map(({ article }) => article), ...saved], null, 2)}\n`,
  );
  await rename(pending, archive);
  const kind = result.posts[0].article.aiGenerated ? 'AI-written articles' : 'source briefings';
  console.log(`Prepared ${result.posts.length} ${kind} for ${date}.`);
}

await publish();
