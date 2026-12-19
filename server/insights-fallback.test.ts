import { describe, expect, it, vi } from 'vitest';
import { generateInsightFallback } from './insights-fallback.js';

function draft(title: string) {
  return {
    title,
    summary: 'A practical guide to improving handoffs in a small business.',
    sections: ['Map the workflow', 'Assign an owner', 'Review the result'].map((heading) => ({
      heading,
      text: 'Identify where work passes between teams. Give the receiving team a short checklist so it can spot missing information before work proceeds.',
    })),
    keyTakeaways: ['Document the handoff.', 'Review it with both teams.'],
  };
}

function geminiResponse(titles: string[]) {
  return Response.json({
    candidates: [{
      finishReason: 'STOP',
      content: { parts: [{ text: JSON.stringify({ articles: titles.map(draft) }) }] },
    }],
  });
}

describe('Gemini Insights fallback', () => {
  it('retains a unique draft and retries only the duplicate topic', async () => {
    const publishedTitle = 'Building a Reliable Supplier Review';
    const duplicate = 'Building a Reliable Supplier Review!';
    const manufacturingTitle = 'How to Map an Assembly Handoff';
    const replacement = 'Trace Delays Across Freight Handoffs';
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(geminiResponse([duplicate, manufacturingTitle]))
      .mockResolvedValueOnce(geminiResponse([replacement]));

    const drafts = await generateInsightFallback(
      'test-key', ['supply chain', 'manufacturing'], [publishedTitle], fetcher,
    );

    expect(fetcher).toHaveBeenCalledTimes(2);
    const secondPrompt = JSON.parse(String(fetcher.mock.calls[1][1]?.body))
      .contents[0].parts[0].text;
    expect(secondPrompt).toContain('same order: supply chain.');
    expect(secondPrompt).toContain(duplicate);
    expect(secondPrompt).toContain(manufacturingTitle);
    expect(drafts.map(({ topicIndex, draft }) => [topicIndex, draft.title])).toEqual([
      [0, replacement], [1, manufacturingTitle],
    ]);
  });

  it('stops after three attempts if all titles are duplicates', async () => {
    const publishedTitle = 'Building a Reliable Supplier Review';
    const fetcher = vi.fn<typeof fetch>()
      .mockImplementation(async () => geminiResponse([publishedTitle]));

    await expect(generateInsightFallback('test-key', ['supply chain'], [publishedTitle], fetcher))
      .rejects.toThrow('unique Insights title');
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
});
