export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { prompt, tier } = req.body || {};
  if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API key not configured' });

  const model = tier === 'default' ? 'gpt-4o' : 'gpt-4o-mini';

  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'Réponds uniquement en JSON valide selon le schéma demandé.' },
        { role: 'user', content: prompt }
      ]
    })
  });

  if (!r.ok) return res.status(r.status).json({ error: 'Upstream AI error' });
  const data = await r.json();
  const content = data.choices?.[0]?.message?.content || '{}';
  return res.status(200).json(JSON.parse(content));
}
