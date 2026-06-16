import Anthropic from '@anthropic-ai/sdk';

import { SYSTEM_PROMPT, buildUserPrompt } from './prompt';

type RecommendInput = {
  features: any;
  preferences: any;
  candidates: any[];
};

export async function handleRecommend(input: RecommendInput, apiKey: string) {
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is not configured');
  }
  const client = new Anthropic({ apiKey });

  const userPrompt = buildUserPrompt(input.features, input.preferences, input.candidates);

  const resp = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [{ role: 'user', content: userPrompt }],
  });

  const text = resp.content
    .filter((b: any) => b.type === 'text')
    .map((b: any) => b.text)
    .join('');

  const json = extractJson(text);
  return {
    generatedAt: Date.now(),
    source: 'claude' as const,
    overallAdvice: String(json.overallAdvice ?? ''),
    recommendations: Array.isArray(json.recommendations) ? json.recommendations : [],
  };
}

function extractJson(text: string): any {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error(`Claude response was not valid JSON: ${trimmed.slice(0, 200)}`);
  }
}
