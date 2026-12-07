import { load } from 'cheerio';
import { z } from 'zod';
import type { InsightArticleData } from '../shared/insights.js';

const sourceUrl = (prefix: string) =>
  z.url().refine((value) => {
    const url = new URL(value);
    return (
      url.origin === 'https://www.federalregister.gov' &&
      !url.username &&
      !url.password &&
      url.pathname.startsWith(prefix)
    );
  });

const noticeSchema = z.object({
  document_number: z.string().regex(/^[A-Za-z0-9-]+$/),
  title: z.string().trim().min(1),
  abstract: z.string().nullish(),
  publication_date: z.iso.date(),
  html_url: sourceUrl('/documents/'),
  body_html_url: sourceUrl('/documents/full_text/html/'),
  type: z.string().trim().min(1),
  action: z.string().nullish(),
  dates: z.string().nullish(),
  agencies: z.array(z.object({ name: z.string() })).default([]),
});

type Notice = z.infer<typeof noticeSchema>;
export type SourceContent = Pick<
  InsightArticleData,
  'summary' | 'sections' | 'keyTakeaways' | 'readTime' | 'source'
>;

const clean = (text: string) =>
  text
    .replace(/\(\s*printed page \d+\s*\)/gi, '')
    .replace(/[\u200b\u00ad]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export const articleWordCount = (article: Pick<InsightArticleData, 'sections'>) =>
  article.sections.reduce((count, [, text]) => count + wordCount(text), 0);

export function needsSourceExpansion(article: InsightArticleData) {
  return (
    /^source-fr-[a-z0-9-]+$/.test(article.slug) &&
    !!article.source &&
    (article.sections.length < 5 || articleWordCount(article) < 300 || article.keyTakeaways.length < 3)
  );
}

// Stop at a sentence boundary where possible; a shortened source extract is
// explicitly marked rather than presented as the complete source paragraph.
function excerpt(text: string, limit: number) {
  const words = text.split(/\s+/);
  if (words.length <= limit) return text;
  const sentences = new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text);
  let complete = '';
  for (const { segment } of sentences) {
    if (wordCount(`${complete} ${segment}`) > limit) break;
    complete += segment;
  }
  return `${complete.trim() || words.slice(0, limit).join(' ')} […]`;
}

function sourceExtract(paragraphs: string[], limit: number) {
  const selected: string[] = [];
  let words = 0;
  for (const paragraph of paragraphs) {
    if (words + wordCount(paragraph) > limit) break;
    selected.push(paragraph);
    words += wordCount(paragraph);
  }
  // Do not cut a numbered source field halfway through its explanation when
  // several complete paragraphs already provide a useful extract.
  if (words >= 70) return `${selected.join(' ')}${selected.length < paragraphs.length ? ' […]' : ''}`;
  return excerpt(paragraphs.join(' '), limit);
}

const reviewSteps: Record<string, string> = {
  'food labeling':
    'Start with the products and markets your team actually serves. Compare the notice with your current label specifications, approved artwork and packaging inventory. Ask the person responsible for labeling to identify which products, if any, need a closer review. Bring packaging suppliers into the discussion before scheduling artwork or print changes. Keep proposed changes separate from approved instructions so an early interpretation does not enter production. A useful output is a product list with an owner, the source question to resolve and the next review date.',
  'supply chain':
    'Map the products, suppliers and trade lanes that could be connected to the subject of this notice. Ask procurement and logistics colleagues to check which information is already available in purchase orders, shipment records and supplier declarations. Record gaps as questions for the appropriate specialist instead of assuming that every supplier or shipment is affected. Keep one controlled copy of the evidence and agree who will follow up. This creates a practical review record before anyone changes a shipping instruction, supplier requirement or commercial commitment.',
  manufacturing:
    'Identify the products, processes or facilities that could be connected to the subject of this notice. Ask operations and the person responsible for the relevant records to review the source together. List the documents already available, the questions that remain open and the person who can answer each one. Avoid changing production instructions solely from a headline or extract. A useful first output is a short review record that connects the source to a specific business activity, assigns an owner and records the next decision needed.',
  'artificial intelligence':
    'Identify the systems, data flows and decisions that could be connected to the subject of this notice. Bring the system owner and the person responsible for data governance into the review. Compare the source with the documentation for actual deployments, rather than treating all AI tools as equivalent. Record unanswered questions and supporting evidence before changing controls or committing to a new supplier. A useful output is a system list with the business purpose, an owner, the information still needed and a date for the next review.',
  'education technology':
    'Identify the learning platforms, student information flows or programs that could be connected to this notice. Ask the program owner and the person responsible for the relevant records to review the original source together. Compare its stated scope with the tools and activities actually used by your organization. Record questions and missing evidence before changing a learning workflow or supplier instruction. A useful output is a short review record naming the relevant activity, the person responsible and the next decision needed.',
};

export function sourceTopic(article: InsightArticleData) {
  const service = article.relatedServices[0];
  if (service === 'fmcg-consulting') return 'food labeling';
  if (service === 'supply-chain-operations') return 'supply chain';
  if (service === 'data-analytics-ai') return 'artificial intelligence';
  if (service === 'education-consulting') return 'education technology';
  return 'manufacturing';
}

export function buildSourceContent(input: unknown, html: string, topic: string): SourceContent {
  const notice = noticeSchema.parse(input);
  const $ = load(html);
  $('script, style, noscript, header, nav, footer, .footnotes, .signature, .document-headings, .printed-page, .end-matter, .fr-box, .fr-seal-block').remove();
  const summary = clean(notice.abstract || $('#summary p').text());
  const dates = clean(
    $('#dates p')
      .map((_, element) => $(element).text())
      .get()
      .join(' ') ||
      notice.dates ||
      '',
  );
  const action = clean(notice.action || $('#action p').text());
  const agency = clean(
    $('#agency p').first().text() || notice.agencies.at(-1)?.name || 'The issuing agency',
  ).replace(/[.;]$/, '');
  const groups: { heading: string; paragraphs: string[] }[] = [];
  let group = { heading: 'Source context', paragraphs: [] as string[] };
  $('#summary, #dates, #action, #agency, #subagency, #subject, #cfr, #docket, #rin, #addresses, #further-info').remove();
  const structuredBody = $('.supplemental-info, .regulatory-text');
  const body = structuredBody.length ? structuredBody : $('body');
  // Never fall back to site navigation, comment instructions or an abstract
  // when the substantive full text could not be obtained.
  body.find('h1, h2, h3, h4, p').each((_, element) => {
    const text = clean($(element).text());
    if (!text) return;
    if (/^h[1-4]$/.test(element.tagName)) {
      if (/^supplementary information:?$/i.test(text)) return;
      if (group.paragraphs.length) groups.push(group);
      group = { heading: text.replace(/:$/, ''), paragraphs: [] };
    } else if (wordCount(text) >= 8 && !/^\[FR Doc\.|^BILLING CODE/.test(text)) {
      group.paragraphs.push(text);
    }
  });
  if (group.paragraphs.length) groups.push(group);
  if (wordCount(groups.flatMap(({ paragraphs }) => paragraphs).join(' ')) < 80) {
    throw new Error(`Notice ${notice.document_number} has insufficient substantive full text.`);
  }

  const published = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${notice.publication_date}T00:00:00Z`));
  const sections: [string, string][] = [
    [
      'What the update covers',
      `${agency} published this ${notice.type.toLowerCase()} on ${published}. ${summary ? `The agency summarizes it as follows: “${summary}”` : `Its subject is ${notice.title}. The extracts below provide the agency’s own explanation.`}`,
    ],
  ];
  const status =
    notice.type === 'Proposed Rule'
      ? 'This is a proposal. Keep proposed changes separate from requirements that have already taken effect.'
      : notice.type === 'Notice'
        ? 'Read the stated action and scope together: a notice can announce a review, an information collection or a proposed action, and should not be treated as a general instruction for every business in the sector.'
        : 'Check the stated scope, effective dates and any exceptions in the complete document before deciding how it applies to a particular product or activity.';
  sections.push([
    'Status and dates',
    [
      `The Federal Register classifies this document as “${notice.type}”.`,
      action ? `The stated action is “${action.replace(/\.$/, '')}”.` : '',
      dates
        ? `The notice gives the following timing information: “${dates}”`
        : 'No timing information was provided in the notice’s dates section; check the complete document for any dates attached to individual provisions.',
      status,
    ]
      .filter(Boolean)
      .join(' '),
  ]);

  // Prefer operative explanations and the collection overview over incidental
  // boilerplate. Keep extracts attributed and retain proposal qualifiers.
  const priority = (heading: string) =>
    /proposed actions|conclusion|overview|description|scope/i.test(heading)
      ? 0
      : /background|determination|context/i.test(heading)
        ? 1
        : 2;
  const ranked = groups
    .map((value, index) => ({ ...value, index }))
    .sort((a, b) => priority(a.heading) - priority(b.heading) || a.index - b.index);
  const chosen = ranked.slice(0, 3).sort((a, b) => a.index - b.index);
  for (const { heading, paragraphs } of chosen) {
    // Small numbered overview paragraphs belong together. Otherwise select
    // complete leading paragraphs, allowing up to 220 words per source section.
    sections.push([`${heading} — from the source`, `“${sourceExtract(paragraphs, 220)}”`]);
  }
  sections.push(['Practical review steps', reviewSteps[topic] || reviewSteps.manufacturing]);
  sections.push([
    'Read the complete notice in context',
    'The source extracts above are selected portions of the published document. They do not reproduce its complete definitions, exceptions, tables, submission instructions or later corrections. Use the original notice linked above to check the parts relevant to your organization and follow any references that affect the question being reviewed. Keep the source publication date and document number with your notes so colleagues can work from the same version. The practical review steps are LinkQ’s general workflow suggestions; they are separate from the agency’s quoted text.',
  ]);

  if (sections.length < 5 || articleWordCount({ sections }) < 300) {
    throw new Error(`Notice ${notice.document_number} did not produce a substantial briefing.`);
  }
  const keyTakeaways = [
    `Source: ${agency}; document ${notice.document_number}, published ${published}.`,
    action
      ? `Stated action: ${action}`
      : `Document type: ${notice.type}; check its scope in the original notice.`,
    dates || 'Check the complete notice for the scope and timing of individual provisions.',
    'Assign a review owner and connect the source to the products, systems or activities your organization actually uses.',
  ];
  const lead = summary ? excerpt(summary, 48) : `A detailed briefing on ${notice.title}`;
  return {
    summary: lead,
    sections,
    keyTakeaways,
    readTime: `${Math.max(2, Math.ceil(wordCount([lead, ...sections.map(([, text]) => text), ...keyTakeaways].join(' ')) / 200))} min read`,
    source: { publisher: 'U.S. Federal Register', url: notice.html_url, date: notice.publication_date },
  };
}

export async function expandSourceNotice(
  documentNumber: string,
  topic: string,
  fetcher: typeof fetch = fetch,
) {
  if (!/^[A-Za-z0-9-]+$/.test(documentNumber)) {
    throw new Error('Invalid Federal Register document number.');
  }
  const response = await fetcher(
    `https://www.federalregister.gov/api/v1/documents/${documentNumber}.json`,
    {
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
    },
  );
  if (!response.ok) throw new Error(`Source detail request returned HTTP ${response.status}.`);
  const notice: Notice = noticeSchema.parse(await response.json());
  if (notice.document_number.toLowerCase() !== documentNumber.toLowerCase()) {
    throw new Error('The source returned a different document.');
  }
  const fullText = await fetcher(notice.body_html_url, {
    redirect: 'error',
    signal: AbortSignal.timeout(15_000),
  });
  if (!fullText.ok) throw new Error(`Source full-text request returned HTTP ${fullText.status}.`);
  const html = await fullText.text();
  if (html.length > 3_000_000) throw new Error('Source full text exceeded the size limit.');
  return buildSourceContent(notice, html, topic);
}
