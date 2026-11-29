import Anthropic from '@anthropic-ai/sdk';
const client = new Anthropic();

const fallback = (c) =>
  `${c.country} ranks #${c.rank} with a Priority Index of ${c.priority_index}. ` +
  `Its largest need is ${c.profile}. See the theme cards for the figures and years.`;

export async function makeBrief(c) {
  const facts = JSON.stringify({
    country: c.country, region: c.region, rank: c.rank,
    priority_index: c.priority_index, profile: c.profile, themes: c.themes,
  });
  try {
    const msg = await client.messages.create({
      model: process.env.CLAUDE_MODEL,
      max_tokens: 350,
      system:
        'You write short briefs for education planners. Use ONLY the numbers in the JSON. ' +
        'Quote each number with its year. If a value is null, say data is unavailable. ' +
        'Never invent statistics. Write 3 to 4 sentences, then one recommended action.',
      messages: [{ role: 'user', content: facts }],
    });
    return msg.content[0].text;
  } catch {
    return fallback(c);
  }
}