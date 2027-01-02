import { z } from 'zod';

export const INSIGHT_CATEGORIES = [
  'Industry Trends',
  'Technology & AI',
  'Business Strategy',
  'Operations & Supply Chain',
  'Case Studies',
  'Research & Reports',
] as const;

export const insightCategorySchema = z.enum(INSIGHT_CATEGORIES);

export const insightSourceSchema = z.object({
  publisher: z.string().min(1).max(200),
  url: z.url(),
  date: z.iso.date(),
});

export const insightReferenceSchema = z.object({
  publisher: z.string().min(1).max(200),
  title: z.string().min(1).max(400),
  url: z.url(),
  date: z.iso.date().optional(),
});

export const insightImageCreditSchema = z.object({
  title: z.string().min(1).max(400),
  creator: z.string().min(1).max(200),
  url: z.url(),
  licenseUrl: z.url(),
});

export const insightArticleSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).max(200),
  title: z.string().min(1).max(600),
  shortTitle: z.string().min(1).max(160).optional(),
  category: insightCategorySchema,
  image: z.string().min(1).max(220),
  imageAlt: z.string().min(1).max(600),
  summary: z.string().min(1).max(2000),
  readTime: z.string().min(1).max(40),
  date: z.iso.date(),
  sections: z.array(z.tuple([z.string().min(1), z.string().min(1)])).min(1),
  keyTakeaways: z.array(z.string().min(1)).min(1),
  relatedServices: z.array(z.string().min(1)),
  relatedArticles: z.array(z.string().min(1)),
  source: insightSourceSchema.optional(),
  sources: z.array(insightReferenceSchema).optional(),
  imageCredit: insightImageCreditSchema.optional(),
  aiGenerated: z.boolean().optional(),
});

export const insightListingSchema = z.object({
  insights: z.array(insightArticleSchema),
  updatedAt: z.iso.datetime(),
});

export type InsightCategory = z.infer<typeof insightCategorySchema>;
export type InsightArticleData = z.infer<typeof insightArticleSchema>;
export type InsightListing = z.infer<typeof insightListingSchema>;

export function insightTitleKey(title: string) {
  return title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
}
