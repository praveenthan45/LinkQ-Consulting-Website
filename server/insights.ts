import type { Prisma } from '@prisma/client';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import {
  insightArticleSchema,
  type InsightArticleData,
  type InsightListing,
} from '../shared/insights.js';
import { db } from './db.js';
import { getIndiaDateString, prepareDailyInsightsBatch } from './insights-engine.js';

const refreshCheckInterval = 15 * 60 * 1000;

async function readStaticArchive(): Promise<InsightArticleData[]> {
  try {
    const raw = await readFile(path.resolve('src/content/dailyInsights.json'), 'utf8');
    const items = z.array(z.unknown()).parse(JSON.parse(raw));
    const parsed: InsightArticleData[] = [];
    for (const item of items) {
      const result = insightArticleSchema.safeParse(item);
      if (result.success) parsed.push(result.data);
    }
    return parsed;
  } catch {
    return [];
  }
}

async function readDirectoryThumbnails(directory: string): Promise<Buffer[]> {
  try {
    const entries = await readdir(directory, { withFileTypes: true });
    const buffers: Buffer[] = [];
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('-small.webp')) continue;
      buffers.push(await readFile(path.join(directory, entry.name)));
    }
    return buffers;
  } catch {
    return [];
  }
}

async function loadBaselineThumbnails(): Promise<Buffer[]> {
  const roots = [path.resolve('public/images'), path.resolve('dist/images')];
  for (const root of roots) {
    const [top, daily] = await Promise.all([
      readDirectoryThumbnails(root),
      readDirectoryThumbnails(path.join(root, 'daily-insights')),
    ]);
    const combined = [...top, ...daily];
    if (combined.length) return combined;
  }
  return [];
}

let refreshing: Promise<void> | undefined;

export function refreshDailyInsights({
  now = new Date(),
  fetcher = fetch,
  logger = console,
}: {
  now?: Date;
  fetcher?: typeof fetch;
  logger?: Pick<Console, 'info' | 'warn'>;
} = {}) {
  refreshing ??= (async () => {
    try {
      const today = getIndiaDateString(now);
      const [staticArticles, dbRows] = await Promise.all([
        readStaticArchive(),
        db.publishedInsight.findMany({
          select: { slug: true, publishedAt: true, article: true, coverSmall: true },
        }),
      ]);

      const dbArticles: InsightArticleData[] = [];
      const dbThumbnails: Buffer[] = [];
      for (const row of dbRows) {
        const parsed = insightArticleSchema.safeParse(row.article);
        if (parsed.success) dbArticles.push(parsed.data);
        if (row.coverSmall) dbThumbnails.push(Buffer.from(row.coverSmall));
      }

      if (
        staticArticles.some((article) => article.date === today) ||
        dbArticles.some((article) => article.date === today) ||
        dbRows.some((row) => row.publishedAt === today)
      ) {
        return;
      }

      const staticThumbnails = await loadBaselineThumbnails();
      const result = await prepareDailyInsightsBatch({
        date: today,
        existingArticles: [...dbArticles, ...staticArticles],
        existingThumbnails: [...dbThumbnails, ...staticThumbnails],
        geminiApiKey: process.env.GEMINI_API_KEY,
        imageMode: 'api',
        fetcher,
        logger,
      });

      if (!result.posts.length) return;

      for (const { article, coverLarge, coverSmall } of result.posts) {
        await db.publishedInsight.upsert({
          where: { slug: article.slug },
          update: {
            publishedAt: article.date,
            article: article as unknown as Prisma.InputJsonValue,
            coverLarge: new Uint8Array(coverLarge),
            coverSmall: new Uint8Array(coverSmall),
            sourceUrl: article.source?.url ?? null,
          },
          create: {
            slug: article.slug,
            publishedAt: article.date,
            article: article as unknown as Prisma.InputJsonValue,
            coverLarge: new Uint8Array(coverLarge),
            coverSmall: new Uint8Array(coverSmall),
            sourceUrl: article.source?.url ?? null,
          },
        });
      }
      logger.info(`insights_auto_published ${today} ${result.posts.length}`);
    } catch (error) {
      logger.warn(
        'insights_auto_publish_failed',
        error instanceof Error ? error.message : 'Unknown error',
      );
    }
  })().finally(() => {
    refreshing = undefined;
  });
  return refreshing;
}

export function startInsightsAutoPublish() {
  void refreshDailyInsights();
  const timer = setInterval(() => void refreshDailyInsights(), refreshCheckInterval);
  timer.unref();
  return () => clearInterval(timer);
}

export async function getDynamicInsights(): Promise<InsightListing> {
  const rows = await db.publishedInsight.findMany({
    orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    select: { article: true, updatedAt: true },
  });
  const parsed: InsightArticleData[] = [];
  for (const row of rows) {
    const result = insightArticleSchema.safeParse(row.article);
    if (result.success) parsed.push(result.data);
  }
  parsed.sort(
    (a, b) => Date.parse(`${b.date}T00:00:00Z`) - Date.parse(`${a.date}T00:00:00Z`),
  );
  const updatedAt = (rows[0]?.updatedAt ?? new Date()).toISOString();
  return { insights: parsed, updatedAt };
}

export async function getDynamicInsightImage(
  slug: string,
  size: 'large' | 'small',
): Promise<Buffer | undefined> {
  const row = await db.publishedInsight.findUnique({
    where: { slug },
    select: { coverLarge: true, coverSmall: true },
  });
  if (!row) return undefined;
  const raw = size === 'small' ? (row.coverSmall ?? row.coverLarge) : (row.coverLarge ?? row.coverSmall);
  return raw ? Buffer.from(raw) : undefined;
}

export async function hasDynamicInsight(slug: string): Promise<boolean> {
  const row = await db.publishedInsight.findUnique({
    where: { slug },
    select: { slug: true },
  });
  return Boolean(row);
}
