// POST /api/generate — AI name generation v3 (Namelix-style), MULTI-PROVIDER
// + SERVER-SIDE DOMAIN FILTERING.
//
// Why v3: v2 returned whatever the model invented — live measurement showed
// ~83% of names had their .com already registered, and many were generic.
// Namelix feels different because availability is part of generation, not an
// afterthought. v3 therefore:
//   1. Asks the model for a pool 2-3x larger than needed, with an
//      availability-aware prompt (coined roots, unusual-but-pronounceable
//      constructions — most real words/common compounds are long taken).
//   2. Checks every candidate's .com against the Verisign registry (RDAP)
//      on the server, in parallel.
//   3. Drops registered names, ranks available ones first (then by a
//      brandability score), and generates more rounds until enough
//      available names are found or attempts run out.
//   4. Returns each name's domain status so the UI shows it instantly.
//
// Providers / keys / env switches: see PROVIDERS below. AI_PROVIDER forces a
// provider, AI_MODEL overrides the model slug. No key -> 501 {source:"no-key"}
// and the frontend falls back to the local demo engine.
//
// Body: {keywords:[], description, style, randomness, exclude:[], maxLength,
//        count, liked:[], avoid:[]}
// Returns: {names:[{name, feedback, domainStatus}], source:"ai", provider,
//           model, stats:{pool, available, takenFiltered, rounds}}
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
function keyOf(env, p) { for (const k of p.keyEnvs || [p.keyEnv]) if (env[k]) return env[k]; return null; }
function pickProvider(env) {
  const forced = (env.AI_PROVIDER || "").toLowerCase();
  if (forced && PROVIDERS[forced]) { const key = keyOf(env, PROVIDERS[forced]); if (key) return { name: forced, ...PROVIDERS[forced], key }; }
  for (const [name, p] of Object.entries(PROVIDERS)) { const key = keyOf(env, p); if (key) return { name, ...p, key }; }
  return null;
}
async function callModel(provider, model, system, prompt, temperature) {
  let res;
  if (provider.format === "anthropic") {
    res = await fetch(provider.url, { method: "POST", headers: { "Content-Type": "application/json", "x-api-key": provider.key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: 2600, temperature, system, messages: [{ role: "user", content: prompt }] }) });
  } else {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${provider.key}` };
    if (provider.name === "openrouter") headers["X-Title"] = "NameLama";
    res = await fetch(provider.url, { method: "POST", headers,
      body: JSON.stringify({ model, temperature, max_tokens: 2600, messages: [{ role: "system", content: system }, { role: "user", content: prompt }] }) });
  }
  if (!res.ok) throw new Error("provider " + res.status);
  const data = await res.json();
  const raw = provider.format === "anthropic"
    ? (data.content || []).filter(x => x.type === "text").map(x => x.text).join("")
    : (data.choices?.[0]?.message?.content || "");
  const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
  return parsed.filter(x => x && x.name).map(x => ({ name: String(x.name).trim(), feedback: String(x.feedback || "").trim() }));
}
async function checkCom(label) {
  try {
    const r = await fetch(`https://rdap.verisign.com/com/v1/domain/${label}.com`, { signal: AbortSignal.timeout(3500), headers: { Accept: "application/rdap+json" } });
    if (r.status === 404) return "avail";
    if (r.ok) return "taken";
  } catch { /* unknown */ }
  return "unknown";
}
function brandScore(name) {
  const s = name.replace(/\s/g, "");
  let score = 0;
  if (s.length >= 5 && s.length <= 9) score += 3; else if (s.length <= 12) score += 1;
  const vowels = (s.match(/[aeiou]/gi) || []).length;
  const ratio = vowels / Math.max(s.length, 1);
  if (ratio >= 0.3 && ratio <= 0.55) score += 2;               // pronounceable
  if (!/(.)\1\1/.test(s)) score += 1;                            // no triple letters
  if (/^[a-z]+$/i.test(s)) score += 1;                           // clean single token
  return score;
}
export async function onRequestPost({ request, env }) {
  const provider = pickProvider(env);
  if (!provider) return Response.json({ source: "no-key", names: [] }, { status: 501 });
  let b;
  try { b = await request.json(); } catch { return Response.json({ error: "bad json" }, { status: 400 }); }
  const model = env.AI_MODEL || provider.defModel;
  const count = Math.min(Math.max(b.count || 24, 6), 48);
  const asArr = v => Array.isArray(v) ? v : (v == null ? [] : [v]); // tolerate scalar shapes — a string keywords crashed .join with an uncaught TypeError (CF 1101)
  const likedArr = asArr(b.liked), avoidArr = asArr(b.avoid);
  const keywords = asArr(b.keywords).slice(0, 8).join(", ");
  const style = STYLE_GUIDE[b.style] || STYLE_GUIDE.auto;
  const randomness = { low: "Stay close to the keywords — direct and relevant.", medium: "Balance relevance with creativity.", high: "Be highly creative and abstract — surprising, startup-style names." }[b.randomness] || "";
  const temperature = b.randomness === "high" ? 1.15 : b.randomness === "low" ? 0.55 : 0.9;
  const excl = asArr(b.exclude).map(e => String(e).toLowerCase());
  const avoid = new Set([...avoidArr, ...likedArr].map(s => String(s).toLowerCase()));
  const system = "You are a world-class brand naming expert, the kind of engine behind Namelix. You invent short, brandable, original business names that a founder could actually register and build a brand on.";
  const poolSize = Math.min(count * 2, 48);
  const seen = new Set();
  let candidates = [];
  let rounds = 0, takenFiltered = 0, available = [];
  const maxRounds = 2; // SPEED: one big round + at most one top-up (was 3 sequential rounds)
  while (rounds < maxRounds && available.length < count) {
    rounds++;
    const prompt = [
      `Generate ${rounds === 1 ? poolSize : Math.min(Math.max((count - available.length) * 3, 12), 48)} business name ideas.`,
      keywords ? `Keywords: ${keywords}.` : "",
      b.description ? `Business: ${b.description}` : "",
      `Style: ${style}.`,
      randomness,
      b.maxLength ? `Each name must be at most ${b.maxLength} letters (excluding spaces).` : "Prefer names of 5-10 letters.",
      excl.length ? `Never use these words, prefixes or suffixes: ${excl.join(", ")}.` : "",
      likedArr.length ? `The user liked these names — generate more in a similar spirit, but not copies: ${likedArr.join(", ")}.` : "",
      avoid.size ? `Do NOT repeat any of these already-shown names: ${[...avoid].slice(0, 60).join(", ")}.` : "",
      `CRITICAL — domain reality: almost every real English word, and most obvious two-word compounds (X + hub/ly/nest/pro), already has its .com registered. Favour COINED names: invented roots, blended fragments of the keywords, unexpected vowel patterns, respellings — names that sound like real brands but are not dictionary entries. Generic descriptive names will be discarded.`,
      `Rules: pronounceable on first reading, easy to spell after hearing once, no hyphens, no numbers, no lazy filler suffixes. Every name different.`,
      `Reply with ONLY a JSON array of objects: [{"name":"...","feedback":"max 6 words on why it works"}]`,
    ].filter(Boolean).join("\n");
    let batch = [];
    try { batch = await callModel(provider, model, system, prompt, temperature); }
    catch (e) { if (rounds === 1 && !candidates.length) return Response.json({ error: "ai provider error", provider: provider.name }, { status: 502 }); break; }
    for (const n of batch) {
      const k = n.name.toLowerCase();
      if (seen.has(k) || avoid.has(k) || excl.some(e => k.includes(e))) continue;
      if (b.maxLength && n.name.replace(/\s/g, "").length > b.maxLength) continue;
      seen.add(k); candidates.push(n);
    }
    // Check every not-yet-checked candidate's .com in parallel
    const fresh = candidates.filter(c => !c._status);
    if (fresh.length) {
      const statuses = await Promise.all(fresh.map(c => checkCom(c.name.toLowerCase().replace(/[^a-z0-9]/g, ""))));
      fresh.forEach((c, i) => c._status = statuses[i]);
    }
    available = candidates.filter(c => c._status === "avail");
    takenFiltered = candidates.filter(c => c._status === "taken").length;
  }
  const unknown = candidates.filter(c => c._status === "unknown");
  const taken = candidates.filter(c => c._status === "taken");
  const rank = arr => arr.sort((a, z) => brandScore(z.name) - brandScore(a.name));
  let out = [...rank(available), ...rank(unknown)];
  if (out.length < Math.min(count, 6)) out = [...out, ...rank(taken)]; // last resort only
  out = out.slice(0, count).map(c => ({ name: c.name, feedback: c.feedback, domainStatus: c._status }));
  return Response.json({ source: "ai", provider: provider.name, model, names: out,
    stats: { pool: candidates.length, available: available.length, takenFiltered, rounds } });
}
