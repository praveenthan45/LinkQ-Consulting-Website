import { z } from 'zod';

const httpsUrl = z.url({ protocol: /^https$/ });

export const investorDealSchema = z.object({
  company: z.string().trim().min(1).max(160),
  investor: z.string().trim().min(1).max(160),
  amount: z.string().trim().min(1).max(100),
  detail: z.string().trim().min(1).max(500),
  url: httpsUrl,
});

export type InvestorDeal = z.infer<typeof investorDealSchema>;

export const investorUpdatesSchema = z.object({
  investors: z.array(z.object({
    slug: z.string().regex(/^[a-z0-9-]{1,80}$/),
    netWorth: z.object({
      usdBillions: z.number().positive(),
      scope: z.enum(['individual', 'family', 'siblings']),
      asOf: z.iso.date(),
      sourceUrl: httpsUrl.refine((url) => {
        const hostname = new URL(url).hostname;
        return hostname === 'forbes.com' || hostname.endsWith('.forbes.com');
      }),
    }).optional(),
    investments: z.object({
      asOf: z.iso.date(),
      deals: z.tuple([investorDealSchema, investorDealSchema]),
    }).optional(),
  })).max(100),
});

export type InvestorUpdates = z.infer<typeof investorUpdatesSchema>;
