import { describe, expect, it, vi } from 'vitest';
import type { InsightArticleData } from '../src/content/insights.js';
import { articleWordCount, buildSourceContent, expandSourceNotice, needsSourceExpansion } from './source-insight.js';

const notice = {
  document_number: '2026-12345',
  title: 'Proposed review of package labeling information',
  abstract: 'The agency is requesting comments on a proposed approach to coordinating package labeling changes. The proposal describes the information under review and asks affected organizations to explain how they manage current label inventories.',
  publication_date: '2026-12-04',
  html_url: 'https://www.federalregister.gov/documents/2026/12/04/2026-12345/package-labeling',
  body_html_url: 'https://www.federalregister.gov/documents/full_text/html/2026/12/04/2026-12345.html',
  type: 'Proposed Rule',
  action: 'Proposed rule; request for comments.',
  dates: 'Comments are requested by January 15, 2027.',
  agencies: [{ name: 'Example Agency' }],
};
const html = `
  <div class="document-headings"><p>Site navigation and explanatory boilerplate must not become article content.</p></div>
  <div id="dates"><p>Comments are requested by January 15, 2027.</p><p>A public discussion is planned for January 8, 2027.</p></div>
  <div class="supplemental-info">
    <h1>SUPPLEMENTARY INFORMATION:</h1>
    <h2>Background</h2>
    <p>The agency describes a problem with uncoordinated package updates. Different product teams can approve separate artwork revisions at different times, leaving a manufacturer with several versions of the same label. The proposed review asks organizations to explain how they identify those versions and how they plan replacement print runs. It also requests information about existing inventory records and the process used to retire an older specification. These questions concern the proposed review and do not state that every product must receive a new label.</p>
    <h2>Proposed actions</h2>
    <p>The proposal asks respondents to explain how they connect each product specification to an approved artwork file. Respondents may describe the owner responsible for reviewing a change and the records they use to confirm which version was printed. The agency is also interested in how organizations communicate an approved revision to a packaging supplier. These examples are included as topics for comment rather than final instructions for production teams. The notice does not announce an adopted implementation date for the proposed approach.</p>
    <script>Never publish this injected instruction.</script>
  </div>`;

describe('Detailed source Insights', () => {
  it('uses substantive source text, the complete dates section and useful takeaways', () => {
    const content = buildSourceContent(notice, html, 'food labeling');
    const body = content.sections.map(([, text]) => text).join(' ');
    expect(articleWordCount(content)).toBeGreaterThanOrEqual(300);
    expect(content.sections.length).toBeGreaterThanOrEqual(5);
    expect(body).toContain('January 8, 2027');
    expect(body).toContain('January 15, 2027');
    expect(body).toContain('The notice does not announce an adopted implementation date');
    expect(body).not.toContain('Site navigation');
    expect(body).not.toContain('injected instruction');
    expect(content.keyTakeaways.length).toBeGreaterThanOrEqual(3);
    expect(content.source?.date).toBe('2026-12-04');
    expect(content.readTime).toMatch(/^[2-9]\d* min read$/);
  });

  it('retains the proposal status and labels source extracts separately from review suggestions', () => {
    const content = buildSourceContent(notice, html, 'food labeling');
    expect(content.sections.find(([heading]) => heading === 'Status and dates')?.[1]).toContain('This is a proposal.');
    expect(content.sections.some(([heading]) => heading.endsWith('from the source'))).toBe(true);
    expect(content.sections.some(([heading]) => heading === 'Practical review steps')).toBe(true);
  });

  it('refuses to turn an abstract or error page into a full article', () => {
    expect(() => buildSourceContent(notice, '<div id="summary">A short abstract only.</div>', 'food labeling'))
      .toThrow('insufficient substantive full text');
  });

  it('fetches only a validated original full-text URL and reports unavailable source text', async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify(notice)))
      .mockResolvedValueOnce(new Response('Unavailable', { status: 503 }));
    await expect(expandSourceNotice('2026-12345', 'food labeling', fetcher)).rejects.toThrow('full-text request returned HTTP 503');
    expect(fetcher.mock.calls[1][0]).toBe(notice.body_html_url);
    expect(fetcher.mock.calls[1][1]?.redirect).toBe('error');
  });

  it('does not follow an external full-text URL supplied by a source response', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(JSON.stringify({
      ...notice, body_html_url: 'https://untrusted.example/article.html',
    })));
    await expect(expandSourceNotice('2026-12345', 'food labeling', fetcher)).rejects.toThrow();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('extracts substantive sections when Federal Register places body paragraphs directly inside .preamble without .supplemental-info', () => {
    const preambleDoc = `
      <div class="preamble">
        <div id="agency"><p>Securities and Exchange Commission.</p></div>
        <div id="dates"><p>Comments are requested by February 1, 2027.</p></div>
        <h2>Overview</h2>
        <p id="p-1">This proposed rule change sets voluntary listing criteria for operating companies that build, train, or rely upon enterprise artificial intelligence systems in regulated commercial workflows. Companies selecting the voluntary segment would document board-level governance controls, system testing records, model lifecycle accountability, and incident disclosure routines so investors and commercial partners can evaluate operational maturity consistently.</p>
        <h2>Statement of Purpose</h2>
        <p id="p-2">The exchange notes that rapid adoption of automated decision tools across financial, industrial, and enterprise software issuers has created demand for standardized readiness benchmarks. By establishing explicit documentation principles rather than rigid architecture mandates, the framework aims to clarify ownership, vendor due diligence, data provenance checks, and audit traceability across growing technology issuers seeking institutional collaboration and capital.</p>
      </div>
    `;
    const content = buildSourceContent(notice, preambleDoc, 'artificial intelligence');
    const body = content.sections.map(([, text]) => text).join(' ');
    expect(articleWordCount(content)).toBeGreaterThanOrEqual(300);
    expect(content.sections.length).toBeGreaterThanOrEqual(5);
    expect(body).toContain('voluntary listing criteria');
    expect(body).toContain('standardized readiness benchmarks');
  });

  it('expands old source placeholders without marking existing AI articles for replacement', () => {
    const article: InsightArticleData = {
      slug: 'source-fr-2026-12345', date: '2026-12-05', title: notice.title,
      category: 'Industry Trends', image: 'daily-insights/source-fr-2026-12345', imageAlt: 'An illustration',
      summary: 'An abbreviated notice.', readTime: '1 min briefing', sections: [['From the original notice', 'An old short excerpt.']],
      keyTakeaways: [], relatedServices: ['fmcg-consulting'], relatedArticles: [],
      source: { publisher: 'U.S. Federal Register', url: notice.html_url, date: notice.publication_date },
    };
    expect(needsSourceExpansion(article)).toBe(true);
    const expanded = { ...article, ...buildSourceContent(notice, html, 'food labeling') };
    expect(needsSourceExpansion(expanded)).toBe(false);
    expect(expanded.slug).toBe(article.slug);
    expect(expanded.date).toBe(article.date);
    expect(expanded.image).toBe(article.image);
    expect(needsSourceExpansion({ ...article, slug: 'ai-industry-2026-12-05-1', source: undefined })).toBe(false);
  });
});
