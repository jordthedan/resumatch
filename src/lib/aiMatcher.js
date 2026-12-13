const MODEL = 'claude-haiku-5-5';

export async function aiScoreMatch(apiKey, resumeText, job) {
  const prompt = `You are scoring how well a candidate's resume fits a job posting.

RESUME:
${resumeText.slice(0, 8000)}

JOB TITLE: ${job.title}
COMPANY: ${job.company}
JOB DESCRIPTION:
${(job.description || '').slice(0, 6000)}

Respond with ONLY a JSON object, no other text, in this exact shape:
{"score": <integer 0-100>, "summary": "<one sentence verdict>", "strengths": ["...", "..."], "gaps": ["...", "..."]}`;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 500,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Anthropic API ${res.status}: ${body.slice(0, 200)}`);
  }

  const data = await res.json();
  const text = data.content?.[0]?.text || '{}';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Could not parse AI response');
  return JSON.parse(jsonMatch[0]);
}
