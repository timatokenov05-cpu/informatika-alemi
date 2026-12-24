/* AI провайдері: OpenAI (немесе OpenAI үйлесімді қызмет) және Anthropic. Кілт тек сервердің айнымалысында сақталады */
export class AIError extends Error { constructor(code, detail) { super(detail || code); this.code = code; } }
const env = k => (process.env[k] || '').trim();
export const configured = () => !!env('AI_API_KEY');

export async function complete({ system, messages, max }) {
  const key = env('AI_API_KEY'); if (!key) throw new AIError('not_configured');
  const anthropic = env('AI_PROVIDER').toLowerCase() === 'anthropic';
  const base = (env('AI_BASE_URL') || (anthropic ? 'https://api.anthropic.com/v1' : 'https://api.openai.com/v1')).replace(/\/$/, '');
  const model = env('AI_MODEL') || (anthropic ? 'claude-haiku-5-5' : 'gpt-5.4-mini');
  const openai = !anthropic && base.includes('api.openai.com');
  const req = anthropic
    ? [`${base}/messages`, { 'x-api-key': key, 'anthropic-version': '2023-06-01' }, { model, max_tokens: max, system, messages }]
    : [`${base}/chat/completions`, { Authorization: `Bearer ${key}` }, Object.assign({ model, messages: [{ role: 'system', content: system }, ...messages], [openai ? 'max_completion_tokens' : 'max_tokens']: max }, env('AI_REASONING') ? { reasoning_effort: env('AI_REASONING') } : {})];
  let r;
  try { r = await fetch(req[0], { method: 'POST', headers: { 'Content-Type': 'application/json', ...req[1] }, body: JSON.stringify(req[2]), signal: AbortSignal.timeout(Number(env('AI_TIMEOUT_MS')) || 50000) }); }
  catch (e) { throw new AIError(e.name === 'TimeoutError' || e.name === 'AbortError' ? 'timeout' : 'upstream', e.name); }
  if (!r.ok) { // провайдердің мәтіні тек серверлік журналға жазылады, кілт пен хабарламалар жазылмайды
    const t = (await r.text().catch(() => '')).slice(0, 300); console.error('provider', r.status, t.split(key).join('***'));
    throw new AIError(r.status === 401 || r.status === 403 ? 'auth' : r.status === 429 || r.status === 529 ? 'busy' : 'upstream', String(r.status));
  }
  const j = await r.json().catch(() => null); if (!j) throw new AIError('upstream', 'json');
  const text = anthropic ? (j.content || []).filter(x => x.type === 'text').map(x => x.text).join('') : ((j.choices || [])[0] || {}).message?.content || '';
  const u = j.usage || {}, tokens = (u.input_tokens ?? u.prompt_tokens ?? 0) + (u.output_tokens ?? u.completion_tokens ?? 0);
  const cut = anthropic ? j.stop_reason === 'max_tokens' : (j.choices || [])[0]?.finish_reason === 'length';
  if (!String(text).trim()) throw Object.assign(new AIError('empty'), { tokens });
  return { text: String(text), tokens, cut };
}
