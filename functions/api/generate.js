// POST /api/generate — AI name generation v4 (NameLama), MULTI-PROVIDER,
// PARALLEL + HARD TIMEOUTS + AVAILABILITY RANKING.
//
// Why v4 (R-050 benchmark): v3 asked one giant model call for a 2x pool, then
// ran a second SEQUENTIAL top-up round, with no timeout on the provider
// fetch. Measured: count=24 took 230s and died (HTTP 530); count=6 took
// ~14–16s. Namelix shows first cards in ~3–5s. v4 therefore:
//   1. Splits the pool across 2–3 CONCURRENT model calls (smaller asks,
//      max_tokens sized to the ask) with an 18s hard timeout per call.
//   2. Checks every candidate's .com against Verisign RDAP in parallel.
//      Subrequest budget respected: model calls + RDAP checks <= ~44
//      (Cloudflare free-plan limit is 50 subrequests per request).
//   3. NO sequential top-up round. Returns one response with names ranked
//      available-first, then unknown, then taken (explicitly marked) —
//      the frontend streams further batches in the background instead.
//   4. Any provider failure returns a clean JSON error fast; the frontend
//      falls back to the local engine. The handler never hangs.
//
// Providers / keys / env switches: see PROVIDERS below. AI_PROVIDER forces a
// provider, AI_MODEL overrides the model slug. No key -> 501 {source:"no-key"}
// and the frontend falls back to the local demo engine.
//
// Body: {keywords:[], description, style, randomness, exclude:[], maxLength,
//        count, liked:[], avoid:[]}
// Returns: {names:[{name, feedback, domainStatus}], source:"ai", provider,
//           model, stats:{pool, available, taken, unknown, calls, ms}}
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
const PROVIDER_TIMEOUT_MS = 18000; // hard cap per model call — never hang
async function callModel(provider, model, system, prompt, temperature, maxTokens) {
  const signal = AbortSignal.timeout(PROVIDER_TIMEOUT_MS);
  let res;
  if (provider.format === "anthropic") {
    res = await fetch(provider.url, { method: "POST", signal, headers: { "Content-Type": "application/json", "x-api-key": provider.key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: maxTokens, temperature, system, messages: [{ role: "user", content: prompt }] }) });
  } else {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${provider.key}` };
    if (provider.name === "openrouter") headers["X-Title"] = "NameLama";
    res = await fetch(provider.url, { method: "POST", signal, headers,
      body: JSON.stringify({ model, temperature, max_tokens: maxTokens, messages: [{ role: "system", content: system }, { role: "user", content: prompt }] }) });
  }
  if (!res.ok) throw new Error("provider " + res.status);
  const data = await res.json();
  const raw = provider.format === "anthropic"
    ? (data.content || []).filter(x => x.type === "text").map(x => x.text).join("")
    : (data.choices?.[0]?.message?.content || "");
  const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
  if (!Array.isArray(parsed)) throw new Error("provider returned non-array");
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
// Per-call creative angle so parallel calls don't converge on the same names.
const ANGLES = [
  "Angle for this batch: playful and friendly — names that feel warm and approachable.",
  "Angle for this batch: premium and confident — names that feel established and high-end.",
  "Angle for this batch: minimal and modern — short, clean, tech-forward names.",
];
export async function onRequestPost({ request, env }) {
  const t0 = Date.now();
  try {
    const provider = pickProvider(env);
    if (!provider) return Response.json({ source: "no-key", names: [] }, { status: 501 });
    let b;
    try { b = await request.json(); } catch { return Response.json({ error: "bad json" }, { status: 400 }); }
    const model = env.AI_MODEL || provider.defModel;
    const count = Math.min(Math.max(b.count || 24, 6), 36);
    const asArr = v => Array.isArray(v) ? v : (v == null ? [] : [v]); // tolerate scalar shapes — a string keywords crashed .join with an uncaught TypeError (CF 1101)
    const likedArr = asArr(b.liked), avoidArr = asArr(b.avoid);
    const keywords = asArr(b.keywords).slice(0, 8).join(", ");
    const style = STYLE_GUIDE[b.style] || STYLE_GUIDE.auto;
    const randomness = { low: "Stay close to the keywords — direct and relevant.", medium: "Balance relevance with creativity.", high: "Be highly creative and abstract — surprising, startup-style names." }[b.randomness] || "";
    const baseTemp = b.randomness === "high" ? 1.15 : b.randomness === "low" ? 0.55 : 0.9;
    const excl = asArr(b.exclude).map(e => String(e).toLowerCase());
    const avoid = new Set([...avoidArr, ...likedArr].map(s => String(s).toLowerCase()));

    // Parallel fan-out: smaller concurrent asks finish far sooner than one
    // giant call, and there is no sequential top-up round. Pool is capped so
    // model calls + RDAP checks stay inside the subrequest budget.
    const calls = count <= 12 ? 2 : 3;
    const poolTarget = Math.min(Math.ceil(count * 1.6), 40);
    const perCall = Math.ceil(poolTarget / calls);
    const maxTokens = perCall * 45 + 140; // ~45 tokens per name incl. feedback
    const system = "You are a world-class brand naming expert, the kind of engine behind Namelix. You invent short, brandable, original business names that a founder could actually register and build a brand on.";
    const promptFor = i => [
      `Generate ${perCall} business name ideas.`,
      keywords ? `Keywords: ${keywords}.` : "",
      b.description ? `Business: ${b.description}` : "",
      `Style: ${style}.`,
      randomness,
      ANGLES[i % ANGLES.length],
      b.maxLength ? `Each name must be at most ${b.maxLength} letters (excluding spaces).` : "Prefer names of 5-10 letters.",
      excl.length ? `Never use these words, prefixes or suffixes: ${excl.join(", ")}.` : "",
      likedArr.length ? `The user liked these names — generate more in a similar spirit, but not copies: ${likedArr.slice(0, 24).join(", ")}.` : "",
      avoid.size ? `Do NOT repeat any of these already-shown names: ${[...avoid].slice(0, 80).join(", ")}.` : "",
      `CRITICAL — domain reality: almost every real English word, and most obvious two-word compounds (X + hub/ly/nest/pro), already has its .com registered. Favour COINED names: invented roots, blended fragments of the keywords, unexpected vowel patterns, respellings — names that sound like real brands but are not dictionary entries.`,
      `Rules: pronounceable on first reading, easy to spell after hearing once, no hyphens, no numbers, no lazy filler suffixes. Every name different.`,
      `Reply with ONLY a JSON array of objects: [{"name":"...","feedback":"max 6 words on why it works"}]`,
    ].filter(Boolean).join("\n");

    const settled = await Promise.allSettled(
      Array.from({ length: calls }, (_, i) =>
        callModel(provider, model, system, promptFor(i),
          Math.min(1.3, Math.max(0.3, baseTemp + [0, 0.15, -0.1][i % 3])), maxTokens))
    );
    const batches = settled.filter(s => s.status === "fulfilled").map(s => s.value);
    if (!batches.length) {
      return Response.json({ error: "ai provider error", provider: provider.name }, { status: 502 });
    }
    // Merge + dedupe + filter.
    const seen = new Set();
    let candidates = [];
    for (const batch of batches) for (const n of batch) {
      const k = n.name.toLowerCase();
      if (seen.has(k) || avoid.has(k) || excl.some(e => k.includes(e))) continue;
      if (b.maxLength && n.name.replace(/\s/g, "").length > b.maxLength) continue;
      const clean = n.name.toLowerCase().replace(/[^a-z0-9]/g, "");
      const minLen = b.maxLength && b.maxLength < 4 ? 3 : 4; // no fragments ("App", "Ren")
      if (clean.length < minLen) continue;
      if (["app","web","pro","hub","lab","name","brand","shop","store","online","site","tech","cloud","data","media","group","best","top","one","all","new","free","easy","fast","smart"].includes(clean)) continue;
      if (asArr(b.keywords).some(k => String(k).toLowerCase().replace(/[^a-z0-9]/g, "") === clean)) continue; // never echo a keyword
      seen.add(k); candidates.push(n);
    }
    // Cap RDAP checks to the subrequest budget; check the strongest first.
    const rdapBudget = 44 - calls;
    candidates.sort((a, z) => brandScore(z.name) - brandScore(a.name));
    const toCheck = candidates.slice(0, rdapBudget);
    const unchecked = candidates.slice(rdapBudget);
    const statuses = await Promise.all(toCheck.map(c => checkCom(c.name.toLowerCase().replace(/[^a-z0-9]/g, ""))));
    toCheck.forEach((c, i) => c._status = statuses[i]);
    unchecked.forEach(c => c._status = "unknown");
    candidates = [...toCheck, ...unchecked];

    // Rank: available first, then unknown, then taken (marked, not hidden) —
    // brandability breaks ties. One response, no waiting for perfection.
    const rankOf = s => s === "avail" ? 0 : s === "unknown" ? 1 : 2;
    candidates.sort((a, z) => rankOf(a._status) - rankOf(z._status) || brandScore(z.name) - brandScore(a.name));
    const stats = {
      pool: candidates.length,
      available: candidates.filter(c => c._status === "avail").length,
      taken: candidates.filter(c => c._status === "taken").length,
      unknown: candidates.filter(c => c._status === "unknown").length,
      calls, ms: Date.now() - t0,
    };
    stats.takenFiltered = stats.taken; // back-compat for older frontends
    const out = candidates.slice(0, count)
      .map(c => ({ name: c.name, feedback: c.feedback, domainStatus: c._status }));
    return Response.json({ source: "ai", provider: provider.name, model, names: out, stats });
  } catch (e) {
    // Never hang, never 1101: clean JSON error, frontend falls back locally.
    return Response.json({ error: "ai provider error" }, { status: 502 });
  }
}
