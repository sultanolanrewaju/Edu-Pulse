import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();
const cache = new Map();

const SYSTEM =
  'You write short briefs for education planners and funders. ' +
  'Use ONLY the numbers in the JSON provided. Quote each number with its year. ' +
  'access.value is % of people with no formal education; retention.value is the drop in points ' +
  'from primary to secondary net enrolment; learning.value is learning-adjusted years of school ' +
  '(LOWER means more need); gender.value is how many points girls trail boys in secondary enrolment. ' +
  'If a value is null, say the data is unavailable. Never invent statistics. ' +
  'Write 3 to 4 sentences, then one line starting with "Recommended action:".';

const fallback = (c) =>
  `${c.country} ranks #${c.rank ?? 'n/a'} with a Priority Index of ${c.priority_index ?? 'n/a'}. ` +
  `Its largest need is: ${c.profile ?? 'not available'}.`;

export default async function handler(req, res) {
  const iso3 = String(req.query.iso3 || '').toUpperCase();
  if (!iso3) return res.status(400).json({ error: 'iso3 required' });

  const proto = req.headers['x-forwarded-proto'] || 'https';
  const url = `${proto}://${req.headers.host}/data/countries.json`;
  const all = await (await fetch(url)).json();
  const c = all.find((x) => x.iso3 === iso3);
  if (!c) return res.status(404).json({ error: 'Not found' });

  if (cache.has(iso3)) return res.json({ iso3, brief: cache.get(iso3), source: 'cache' });

  try {
    const msg = await client.messages.create({
      model: process.env.CLAUDE_MODEL,
      max_tokens: 1500,
      system: SYSTEM,
      messages: [{ role: 'user', content: JSON.stringify({
        country: c.country, region: c.region, rank: c.rank,
        priority_index: c.priority_index, largest_need: c.profile,
        themes: c.themes, out_of_school_latest: c.out_of_school?.latest,
        regional_median: c.regional_median }) }],
    });
    const brief = msg.content
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();
    if (!brief) throw new Error('Empty response from model');
    cache.set(iso3, brief);
    res.json({ iso3, brief, source: 'claude' });
  } catch (e) {
    console.error('Brief failed:', e.message);
    res.json({ iso3, brief: fallback(c), source: 'fallback', error: e.message });
  }
}
