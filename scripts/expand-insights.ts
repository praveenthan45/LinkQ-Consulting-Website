import 'dotenv/config';
import { readFile, rename, writeFile } from 'node:fs/promises';
import type { InsightArticleData } from '../src/content/insights.js';
import { articleWordCount, expandSourceNotice, needsSourceExpansion, sourceTopic } from './source-insight.js';

const archive = new URL('../src/content/dailyInsights.json', import.meta.url);
const saved: InsightArticleData[] = JSON.parse(await readFile(archive, 'utf8'));
const dryRun = process.argv.includes('--dry-run');
const allSources = process.argv.includes('--all-sources');
let expanded = 0;
let failed = 0;

for (const article of saved.filter((article) => needsSourceExpansion(article) ||
  (allSources && /^source-fr-[a-z0-9-]+$/.test(article.slug) && !!article.source))) {
  try {
    const documentNumber = article.slug.slice('source-fr-'.length);
    const content = await expandSourceNotice(documentNumber, sourceTopic(article));
    console.log(`${article.slug}: ${articleWordCount(article)} → ${articleWordCount(content)} words, ${content.sections.length} sections.`);
    // Keep slug, date, artwork and service relationships exactly as published.
    Object.assign(article, content);
    expanded++;
  } catch (error) {
    failed++;
    console.warn(`Could not expand ${article.slug}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

if (expanded && !dryRun) {
  const pending = new URL(`${archive.href}.tmp`);
  await writeFile(pending, `${JSON.stringify(saved, null, 2)}\n`);
  await rename(pending, archive);
}
console.log(`${dryRun ? 'Previewed' : 'Expanded'} ${expanded} source briefings; ${failed} pending source retrieval.`);
if (failed) process.exitCode = 1;
