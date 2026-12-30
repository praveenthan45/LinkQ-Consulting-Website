import { investorProfiles, wealthSnapshotDate } from '../src/content/investors.js';
import { investorUpdatesSchema, type InvestorUpdates } from '../shared/investor-updates.js';

const refreshInterval = 6 * 60 * 60 * 1000;
const retryInterval = 15 * 60 * 1000;
const featuredSlugs = new Set(investorProfiles.map(({ slug }) => slug));
const latest = new Map<string, InvestorUpdates['investors'][number]>();
let refreshAfter = 0;
let pendingRefresh: Promise<void> | undefined;

async function refresh(url: string) {
  try {
    if (new URL(url).protocol !== 'https:') throw new Error('Expected an HTTPS feed');
    const token = process.env.INVESTOR_DATA_FEED_TOKEN;
    const response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error('Feed request failed');

    const { investors } = investorUpdatesSchema.parse(await response.json());
    const today = new Date().toISOString().slice(0, 10);
    for (const { slug, netWorth, investments } of investors) {
      if (!featuredSlugs.has(slug)) continue;
      const current = latest.get(slug);
      const previousWealthDate = current?.netWorth?.asOf ?? wealthSnapshotDate;
      const latestWealth = netWorth && netWorth.asOf >= previousWealthDate && netWorth.asOf <= today
        ? netWorth : current?.netWorth;
      const latestDeals = investments && investments.asOf >= (current?.investments?.asOf ?? '') && investments.asOf <= today
        ? investments : current?.investments;
      if (latestWealth || latestDeals) {
        latest.set(slug, { slug, netWorth: latestWealth, investments: latestDeals });
      }
    }
    refreshAfter = Date.now() + refreshInterval;
  } catch {
    refreshAfter = Date.now() + retryInterval;
    console.warn('investor_feed_unavailable');
  }
}

export async function getInvestorUpdates(): Promise<InvestorUpdates> {
  const url = process.env.INVESTOR_DATA_FEED_URL?.trim();
  if (url && Date.now() >= refreshAfter) {
    pendingRefresh ??= refresh(url).finally(() => { pendingRefresh = undefined; });
    await pendingRefresh;
  }
  return { investors: [...latest.values()] };
}
