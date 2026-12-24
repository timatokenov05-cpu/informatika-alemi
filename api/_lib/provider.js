/* AI провайдері: Cloudflare Workers AI (кілтсіз), OpenAI (немесе OpenAI үйлесімді қызмет) және Anthropic.
   Кілт керек болса, ол тек сервердің айнымалысында сақталады */
export class AIError extends Error { constructor(code, detail) { super(detail || code); this.code = code; } }
const env = k => (process.env[k] || '').trim();
let CF = null;                                   // Cloudflare Workers ішінде env.AI беріледі
export const bind = ai => { CF = ai || null; };
const useCF = () => !!CF && !env('AI_API_KEY');
export const configured = () => !!env('AI_API_KEY') || !!CF;
const spent = t => /\b3036\b|daily free allocation/i.test(t);   // Cloudflare-дің күндік тегін шегі бітті
const strip = t => String(t || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();

async function cloudflare({ system, messages, max }) {
  const model = env('AI_MODEL') || '@cf/google/gemma-4-26b-a4b-it', body = { messages: [{ role: 'system', content: system }, ...messages], [/llama|mistral|gemma-3/.test(model) ? 'max_tokens' : 'max_completion_tokens']: max };
  if (/gemma-4|qwen3/.test(model)) body.chat_template_kwargs = { enable_thinking: false };
  let j, timer;
  try { j = await Promise.race([CF.run(model, body), new Promise((_, no) => { timer = setTimeout(() => no(new AIError('timeout')), Number(env('AI_TIMEOUT_MS')) || 60000); })]); }
  catch (e) {
    if (e instanceof AIError) throw e;
    const t = String(e && e.message || e); console.error('workers-ai', t.slice(0, 300));
    throw new AIError(spent(t) ? 'budget' : /\b3040\b|capacity/i.test(t) ? 'busy' : /\b300[78]\b|timed? ?out/i.test(t) ? 'timeout' : 'upstream', t.slice(0, 80));
  } finally { clearTimeout(timer); }
  const c = (j && j.choices || [])[0], text = strip(c ? c.message && c.message.content : j && j.response), u = j && j.usage || {}, tokens = (u.prompt_tokens || 0) + (u.completion_tokens || 0);
  if (!text) throw Object.assign(new AIError('empty'), { tokens });
  return { text, tokens, cut: !!c && c.finish_reason === 'length' };
}

export async function complete({ system, messages, max }) {
  if (useCF()) return cloudflare({ system, messages, max });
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
    throw new AIError(r.status === 401 || r.status === 403 ? 'auth' : spent(t) ? 'budget' : r.status === 429 || r.status === 529 ? 'busy' : 'upstream', String(r.status));
  }
  const j = await r.json().catch(() => null); if (!j) throw new AIError('upstream', 'json');
  const text = anthropic ? (j.content || []).filter(x => x.type === 'text').map(x => x.text).join('') : ((j.choices || [])[0] || {}).message?.content || '';
  const u = j.usage || {}, tokens = (u.input_tokens ?? u.prompt_tokens ?? 0) + (u.output_tokens ?? u.completion_tokens ?? 0);
  const cut = anthropic ? j.stop_reason === 'max_tokens' : (j.choices || [])[0]?.finish_reason === 'length';
  if (!String(text).trim()) throw Object.assign(new AIError('empty'), { tokens });
  return { text: String(text), tokens, cut };
}
