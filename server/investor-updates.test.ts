import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const netWorth = {
  usdBillions: 7.5,
  scope: 'individual',
  asOf: '2026-12-10',
  sourceUrl: 'https://www.forbes.com/profile/venu-srinivasan-1/',
};
const deal = {
  company: 'Example venture',
  investor: 'Example investing company',
  amount: '₹100 crore',
  detail: 'Example investment used to test the feed.',
  url: 'https://example.com/deal',
};
const investments = {
  asOf: '2026-12-12',
  deals: [deal, { ...deal, company: 'Another example venture' }],
};
const investor = { slug: 'venu-srinivasan', netWorth, investments };

describe('investor updates', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));
    vi.stubEnv('INVESTOR_DATA_FEED_URL', 'https://example.com/investor-feed');
    vi.stubEnv('INVESTOR_DATA_FEED_TOKEN', 'test-token');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('uses the bundled page data when no feed is configured', async () => {
    vi.stubEnv('INVESTOR_DATA_FEED_URL', '');
    const fetchFeed = vi.fn();
    vi.stubGlobal('fetch', fetchFeed);
    const { getInvestorUpdates } = await import('./investor-updates.js');
    expect(await getInvestorUpdates()).toEqual({ investors: [] });
    expect(fetchFeed).not.toHaveBeenCalled();
  });

  it('refreshes sourced data for featured investors and shares one request across visitors', async () => {
    const fetchFeed = vi.fn().mockResolvedValue(Response.json({
      investors: [investor, { ...investor, slug: 'unlisted-investor' }],
    }));
    vi.stubGlobal('fetch', fetchFeed);
    const { getInvestorUpdates } = await import('./investor-updates.js');
    const listings = await Promise.all([getInvestorUpdates(), getInvestorUpdates()]);
    expect(listings).toEqual([{ investors: [investor] }, { investors: [investor] }]);
    expect(fetchFeed).toHaveBeenCalledOnce();
    expect(fetchFeed).toHaveBeenCalledWith('https://example.com/investor-feed', expect.objectContaining({
      headers: { Authorization: 'Bearer test-token' },
    }));
    await getInvestorUpdates();
    expect(fetchFeed).toHaveBeenCalledOnce();
  });

  it('keeps each latest valid field when another field gets older or a refresh fails', async () => {
    const newDeals = { ...investments, asOf: '2026-12-14' };
    const fetchFeed = vi.fn()
      .mockResolvedValueOnce(Response.json({ investors: [investor] }))
      .mockResolvedValueOnce(Response.json({ investors: [{
        slug: investor.slug,
        netWorth: { ...netWorth, asOf: '2026-12-01', usdBillions: 4 },
        investments: newDeals,
      }] }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }));
    vi.stubGlobal('fetch', fetchFeed);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { getInvestorUpdates } = await import('./investor-updates.js');
    await getInvestorUpdates();
    vi.setSystemTime(new Date('2026-12-16T12:00:00Z'));
    const expected = { investors: [{ ...investor, investments: newDeals }] };
    expect(await getInvestorUpdates()).toEqual(expected);
    vi.setSystemTime(new Date('2026-12-17T12:00:00Z'));
    expect(await getInvestorUpdates()).toEqual(expected);
    expect(await getInvestorUpdates()).toEqual(expected);
    expect(fetchFeed).toHaveBeenCalledTimes(3);
  });
});
