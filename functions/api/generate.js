// POST /api/generate — AI name generation (the Namelix-style core), MULTI-PROVIDER.
// Runs on Cloudflare Pages Functions. Keys are Cloudflare env secrets, never in the repo.
//
// Provider selection:
//   AI_PROVIDER env forces one of: openrouter | openai | anthropic | gemini |
//     deepseek | mistral | qwen | xai | llama
//   Otherwise the first available key wins, in that same order.
//   AI_MODEL env sets the model for any provider (use that provider's model slug);
//   every default model below is only a starting point — override it freely.
//
// Keys (set whichever you use):
//   OPENROUTER_API_KEY — one key, all models (user's chosen default, 2026-12-06)
//   OPENAI_API_KEY / ANTHROPIC_API_KEY / GEMINI_API_KEY / DEEPSEEK_API_KEY
//   MISTRAL_API_KEY / QWEN_API_KEY (Alibaba DashScope) / XAI_API_KEY (Grok)
//   GROQ_API_KEY or LLAMA_API_KEY — Llama is open-weight, served via Groq
//
// Body: {keywords:[], description, style, randomness, exclude:[], maxLength, count, liked:[]}
// Returns {names:[{name, feedback}], source:"ai", provider, model}
// or 501 {source:"no-key"} so the frontend falls back to the local demo engine.
const STYLE_GUIDE = {
  auto: "a mix of the styles below",
  brandable: "invented brandable names like Google, Rolex, Kodak — coined, short, memorable, not dictionary words",
  evocative: "evocative names like RedBull, Forever21 — a vivid word combination that suggests a feeling or image",
  phrase: "short phrases like Dollar Shave Club — two or three real words forming a catchy phrase",
  compound: "compound words like FedEx, Microsoft, Facebook — two word parts fused into one word",
  alternate: "alternate spellings like Lyft, Fiverr, Flickr — a real word respelled in a distinctive way",
  nonenglish: "non-English sounding words like Toyota, Audi, Zara — elegant foreign-feel words",
  realwords: "real dictionary words like Apple, Amazon, Shell used as a brand name",
};
const PROVIDERS = {
  openrouter: { keyEnv: "OPENROUTER_API_KEY", url: "https://openrouter.ai/api/v1/chat/completions", format: "openai", defModel: "openai/gpt-4o-mini" },
  openai:     { keyEnv: "OPENAI_API_KEY",     url: "https://api.openai.com/v1/chat/completions",    format: "openai", defModel: "gpt-4o-mini" },
  gemini:     { keyEnv: "GEMINI_API_KEY",     url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", format: "openai", defModel: "gemini-2.0-flash" },
  deepseek:   { keyEnv: "DEEPSEEK_API_KEY",   url: "https://api.deepseek.com/chat/completions",     format: "openai", defModel: "deepseek-chat" },
  anthropic:  { keyEnv: "ANTHROPIC_API_KEY",  url: "https://api.anthropic.com/v1/messages",         format: "anthropic", defModel: "claude-3-5-haiku-latest" },
  mistral:    { keyEnv: "MISTRAL_API_KEY",    url: "https://api.mistral.ai/v1/chat/completions",    format: "openai", defModel: "mistral-small-latest" },
  qwen:       { keyEnv: "QWEN_API_KEY",       url: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions", format: "openai", defModel: "qwen-plus" },
  xai:        { keyEnv: "XAI_API_KEY",        url: "https://api.x.ai/v1/chat/completions",          format: "openai", defModel: "grok-3-mini" },
  llama:      { keyEnvs: ["GROQ_API_KEY", "LLAMA_API_KEY"], url: "https://api.groq.com/openai/v1/chat/completions", format: "openai", defModel: "llama-3.3-70b-versatile" },
};
function keyOf(env, p) {
  for (const k of p.keyEnvs || [p.keyEnv]) if (env[k]) return env[k];
  return null;
}
function pickProvider(env) {
  const forced = (env.AI_PROVIDER || "").toLowerCase();
  if (forced && PROVIDERS[forced]) { const key = keyOf(env, PROVIDERS[forced]); if (key) return { name: forced, ...PROVIDERS[forced], key }; }
  for (const [name, p] of Object.entries(PROVIDERS)) { const key = keyOf(env, p); if (key) return { name, ...p, key }; }
  return null;
}
export async function onRequestPost({ request, env }) {
  const provider = pickProvider(env);
  if (!provider) return Response.json({ source: "no-key", names: [] }, { status: 501 });
  let b;
  try { b = await request.json(); } catch { return Response.json({ error: "bad json" }, { status: 400 }); }
  const keywords = (b.keywords || []).slice(0, 8).join(", ");
  const count = Math.min(Math.max(b.count || 24, 6), 48);
  const style = STYLE_GUIDE[b.style] || STYLE_GUIDE.auto;
  const randomness = { low: "Stay close to the keywords — direct and relevant.", medium: "Balance relevance with creativity.", high: "Be highly creative and abstract — surprising, startup-style names." }[b.randomness] || "";
  const liked = (b.liked || []).slice(0, 20);
  const system = "You are a world-class brand naming expert, the kind of engine behind Namelix. You invent short, brandable, original business names.";
  const prompt = [
    `Generate ${count} business name ideas.`,
    keywords ? `Keywords: ${keywords}.` : "",
    b.description ? `Business: ${b.description}` : "",
    `Style: ${style}.`,
    randomness,
    b.maxLength ? `Each name must be at most ${b.maxLength} letters (excluding spaces).` : "Prefer names under 12 letters.",
    (b.exclude || []).length ? `Never use these words, prefixes or suffixes: ${b.exclude.join(", ")}.` : "",
    liked.length ? `The user liked these names — generate more in a similar spirit, but not copies: ${liked.join(", ")}.` : "",
    `Rules: names must be pronounceable, easy to spell after hearing once, no hyphens, no numbers, no generic filler (solutions, services, global, tech appended lazily). All names must be different from each other.`,
    `Reply with ONLY a JSON array of objects: [{"name":"...","feedback":"one short sentence on why it works"}]`,
  ].filter(Boolean).join("\n");
  const temperature = b.randomness === "high" ? 1.1 : b.randomness === "low" ? 0.5 : 0.85;
  const model = env.AI_MODEL || provider.defModel;
  let res;
  if (provider.format === "anthropic") {
    res = await fetch(provider.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": provider.key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: 2000, temperature, system, messages: [{ role: "user", content: prompt }] }),
    });
  } else {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${provider.key}` };
    if (provider.name === "openrouter") { headers["X-Title"] = "NameForge"; }
    res = await fetch(provider.url, {
      method: "POST", headers,
      body: JSON.stringify({ model, temperature, messages: [{ role: "system", content: system }, { role: "user", content: prompt }] }),
    });
  }
  if (!res.ok) return Response.json({ error: "ai provider error", provider: provider.name, status: res.status }, { status: 502 });
  const data = await res.json();
  let raw = "";
  if (provider.format === "anthropic") raw = (data.content || []).filter(x => x.type === "text").map(x => x.text).join("");
  else raw = data.choices?.[0]?.message?.content || "";
  let names = [];
  try {
    const text = raw.replace(/```json|```/g, "").trim();
    names = JSON.parse(text).filter(x => x && x.name).map(x => ({ name: String(x.name).trim(), feedback: String(x.feedback || "").trim() }));
  } catch { return Response.json({ error: "ai parse error", provider: provider.name }, { status: 502 }); }
  const excl = (b.exclude || []).map(e => String(e).toLowerCase());
  const seen = new Set();
  names = names.filter(n => {
    const k = n.name.toLowerCase();
    if (seen.has(k) || excl.some(e => k.includes(e))) return false;
    if (b.maxLength && n.name.replace(/\s/g, "").length > b.maxLength) return false;
    seen.add(k); return true;
  });
  return Response.json({ source: "ai", provider: provider.name, model, names });
}
