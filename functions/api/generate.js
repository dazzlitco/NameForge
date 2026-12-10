// POST /api/generate — AI name generation v8 (NameLama), MULTI-PROVIDER,
// PARALLEL + SOFT DEADLINES + FIT-AND-AVAILABLE RANKING + MODEL ROTATION.
//
// v8 (R-058): model rotation. AI_POOL env lists weighted models
// (`model@weight;provider:model@weight`, provider defaults to
// openrouter); unset -> STARTER_POOL via the existing OpenRouter key;
// "off" -> legacy single model. Each browser session is deterministically
// assigned one pool model (hash of the session id the frontend sends),
// so a session stays on one model across batches while different
// sessions spread across models for quality comparison. If every call
// on the picked model fails, the generation retries once on the next
// pool entry. Response tags provider+model actually used + fallback.
//
// v7 (R-057): first batch must be genuinely usable — strong fit AND
// available. Larger pool checked deeper within the same subrequest budget;
// tiered/quota ranking surfaces the best clean available names without
// promoting soup; suffix-soup and expanded trademark screens demote traps;
// root/tail diversity caps stop pattern repetition; phrase style must
// produce actual phrases. Speed/never-wedge architecture unchanged.
//
// v6 (R-056, user directive 2026-12-10): "Just name availability is not a
// required feature, the available name must be a perfect fit for that
// business too. It is most important." R-053's availability push produced
// meaningless letter-soup (Cyleazt, Kneadzy, Fazjour). Changes:
//   1. Prompt rebuilt around the brief: every candidate must visibly
//      connect to keywords/description/industry/customer feeling; coined
//      names built from meaningful morphemes (blends, truncations,
//      metaphors), pronounceable + spellable; letter-soup banned.
//      Availability is a bonus, never traded against fit.
//   2. Fit-aware ranking: composite = fitScore + availability bonus
//      (avail +6, unknown +2). Fit = model ordering + brief-morpheme
//      overlap + pronounceability + length. A high-fit taken name now
//      outranks an irrelevant available one.
//   3. Pronounceability quality gate rejects unpronounceable candidates.
//   Speed architecture (parallel calls, soft deadlines, names-only)
//   unchanged from v5.
//
// v4 (R-051) fixed the hang/slowness architecture: parallel calls, hard
// timeouts, no sequential top-up. v5 (R-053) tunes speed + availability
// yield against measured baselines (2026-12-10, live):
//   BEFORE: count=24 server ~4.5s; fitness app pool 1/39 .com-available,
//           coffee shop 8/39. First cards perceived 10–15s in Chrome.
// Changes:
//   1. Names-only model output (JSON array of strings). Per-name AI
//      feedback was ~40% of output tokens and the modal already falls
//      back to local feedback — dropping it roughly halves generation
//      time and funds a bigger candidate pool at the same latency.
//   2. Bigger pool: count=24 -> 3 calls x 16 = ~48 candidates; RDAP
//      checks capped at 41 so calls + checks <= 44 subrequests
//      (Cloudflare free-plan limit is 50).
//   3. Soft deadlines: proceed once >=2 model calls have landed and
//      2.5s have elapsed (never wait for the slowest straggler when we
//      already hold a full pool); RDAP stragglers past 1.6s report
//      "unknown" instead of blocking the response.
//   4. Availability-first prompt: ban keyword+generic-suffix builds and
//      dictionary compounds (almost always registered); require mostly
//      fully-invented roots with uncommon letter combinations, 6-10
//      letters. Near-duplicate suppression spends RDAP checks on
//      diverse candidates; scoring penalises keyword chunks and
//      generic suffixes when choosing which candidates to check.
//   5. Unchanged guarantees: 18s hard timeout per provider call, clean
//      fast JSON errors, no sequential rounds, handler never hangs.
//
// Providers / keys / env switches: see PROVIDERS below. AI_PROVIDER forces a
// provider, AI_MODEL overrides the model slug. No key -> 501 {source:"no-key"}
// and the frontend falls back to the local demo engine.
//
// Body: {keywords:[], description, style, randomness, exclude:[], maxLength,
//        count, liked:[], avoid:[], session}
// Returns: {names:[{name, feedback:"", domainStatus}], source:"ai", provider,
//           model, fallback, stats:{pool, available, taken, unknown, calls, ms}}
const STYLE_GUIDE = {
  auto: "a mix led by invented-but-suggestive brandable names (like Google, Zillow), with a few evocative or compound names — every name must still point at this business",
  brandable: "invented brandable names like Google, Zillow, Kodak — coined from meaningful roots of THIS brief (blend or truncate words from the keywords, description, industry or customer feeling), suggestive of the business, never random letters",
  evocative: "evocative names like RedBull, Virgin — a vivid metaphor or image drawn from this business's world: what it does, how it feels, what the customer gains",
  phrase: "short phrases like Dollar Shave Club or Swoon & Marry — EXACTLY two or three separate real words in every name, forming a catchy phrase that says something true about this business or its customer; never one fused compound word",
  compound: "compound words like FedEx, Microsoft, Snapchat — exactly one fused word made from two meaningful parts, at least one part drawn from this brief's world and the other an unexpected image, benefit or sound (never the raw keyword plus a generic suffix, never a plain descriptive pair)",
  alternate: "alternate spellings like Lyft, Fiverr, Flickr — a real word connected to this business, respelled in a distinctive but still readable way",
  nonenglish: "names from a real foreign root like Toyota, Audi, Zara — an actual word or root from another language whose meaning or sound suits this business, not pseudo-foreign letter-soup",
  realwords: "real dictionary words like Apple, Amazon, Shell used as a brand name — chosen because their meaning or connotation fits this business, not at random",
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
// ---- Model rotation (R-058) ----
// AI_POOL env: semicolon-separated entries `model@weight` (provider
// defaults to openrouter) or `provider:model@weight` for direct
// providers. Model slugs contain slashes (openai/gpt-4o-mini) and may
// carry variant suffixes (:free, :batch) — a prefix only counts as a
// provider when it exactly matches a PROVIDERS key. Precedence:
// AI_POOL env ("off" or a single entry = no rotation) > starter pool
// below > legacy AI_PROVIDER/AI_MODEL single-model behaviour.
// Starter pool verified against the OpenRouter models API 2026-12-10
// (pricing per 1M tokens in/out): gpt-4o-mini $0.15/$0.60,
// claude-sonnet-5.5 $2.00/$10.00, deepseek-chat $0.32/$0.89,
// gemini-3.6-flash $0.75/$3.75.
const STARTER_POOL = [
  { provider: "openrouter", model: "openai/gpt-4o-mini", weight: 2 },
  { provider: "openrouter", model: "anthropic/claude-sonnet-5.5", weight: 1 },
  { provider: "openrouter", model: "deepseek/deepseek-chat", weight: 1 },
  { provider: "openrouter", model: "google/gemini-3.6-flash", weight: 1 },
];
function parsePool(raw) {
  if (raw == null) return null;              // unset -> starter pool
  const s = String(raw).trim();
  if (!s) return null;
  if (/^off$/i.test(s)) return [];           // rotation disabled -> legacy
  const out = [];
  for (const part of s.split(/[;,]/)) {
    const entry = part.trim();
    if (!entry) continue;
    let body = entry, weight = 1;
    const at = entry.lastIndexOf("@");
    if (at >= 0) {
      body = entry.slice(0, at).trim();
      weight = Number(entry.slice(at + 1).trim());
      if (!Number.isFinite(weight) || weight <= 0) continue; // malformed -> ignore entry
    }
    let provider = "openrouter", model = body;
    const colon = body.indexOf(":");
    if (colon > 0 && PROVIDERS[body.slice(0, colon).toLowerCase()]) {
      provider = body.slice(0, colon).toLowerCase();
      model = body.slice(colon + 1).trim();
    }
    if (!model || /\s/.test(model)) continue; // malformed -> ignore entry
    const dupe = out.find(e => e.provider === provider && e.model === model);
    if (dupe) dupe.weight += weight; else out.push({ provider, model, weight });
  }
  return out; // [] when every entry malformed -> legacy (safe default)
}
function hashSession(id) { // FNV-1a: same session id -> same pick, always
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0) / 4294967296;
}
function pickFromPool(pool, sessionId) {
  const total = pool.reduce((a, e) => a + e.weight, 0);
  const valid = typeof sessionId === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(sessionId);
  let r = (valid ? hashSession(sessionId) : Math.random()) * total;
  for (const e of pool) { r -= e.weight; if (r < 0) return e; }
  return pool[pool.length - 1];
}
function resolvePool(env) {
  // Usable entries [{provider:{...}, model, weight}], or null for legacy.
  const parsed = parsePool(env.AI_POOL);
  let entries;
  if (parsed === null) {
    // Starter pool only when it can actually run and the owner hasn't
    // forced a different provider; otherwise legacy behaviour.
    const forced = (env.AI_PROVIDER || "").toLowerCase();
    if (forced && forced !== "openrouter") return null;
    entries = STARTER_POOL;
  } else entries = parsed;
  const usable = [];
  for (const e of entries) {
    const p = PROVIDERS[e.provider];
    const key = p && keyOf(env, p);
    if (key) usable.push({ provider: { name: e.provider, ...p, key }, model: e.model, weight: e.weight });
  }
  return usable.length ? usable : null;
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
  // Names-only output; tolerate {name} objects from older prompts/providers.
  return parsed.map(x => typeof x === "string" ? x.trim() : String(x?.name || "").trim()).filter(Boolean);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function checkCom(label) {
  const work = (async () => {
    try {
      const r = await fetch(`https://rdap.verisign.com/com/v1/domain/${label}.com`, { signal: AbortSignal.timeout(3500), headers: { Accept: "application/rdap+json" } });
      if (r.status === 404) return "avail";
      if (r.ok) return "taken";
    } catch { /* unknown */ }
    return "unknown";
  })();
  // Soft deadline: a slow registry answer must not block first cards.
  return Promise.race([work, sleep(2000).then(() => "unknown")]);
}
const GENERIC_SUFFIX = /(hub|ly|nest|pro|labs?|flow|wave|sync|base|spot|loop|forge|stack|wise|path|grid|lane|port|deck|hq|go|up|ify|ster)$/;
const STOPWORDS = new Set(["the","and","for","with","that","this","from","your","you","our","are","business","company","service","services","app","online","best","new","top","get","make","made","help","helps","using","use","used","all","any","per","via"]);
function briefWords(kwList, description) {
  const words = new Set();
  const add = t => String(t||"").toLowerCase().replace(/[^a-z\s]/g," ").split(/\s+/)
    .forEach(w => { if (w.length >= 4 && !STOPWORDS.has(w)) words.add(w); });
  kwList.forEach(add); add(description);
  return [...words];
}
// Pronounceability gate (R-056): reject letter-soup the model still emits.
// Plausible English clusters (str, thr, sch...) pass; implausible ones
// (zj, zk, zt, q-without-u, 4+ consonant runs) do not.
function pronounceable(clean) {
  if (!/[aeiouy]/.test(clean)) return false;
  const vowels = (clean.match(/[aeiouy]/g) || []).length;
  const ratio = vowels / clean.length;
  if (ratio < 0.2 || ratio > 0.72) return false;
  if (/[aeiou]{3,}|(aa|ii|uu)$/.test(clean)) return false;  // crazaa-style vowel runs/endings
  if (/q(?![u])/.test(clean)) return false;                  // q must carry its u
  if (/[bcdfghjklmnpqrstvwxz]{4,}/.test(clean)) return false; // 4+ consonant run
  if (/[zqxvj][bcdfgjklmnpqrstvwxz]/.test(clean)) return false; // zj/zk/zt/xc-style clusters
  if (/[bcdfghjklmnpqrstvwxz][zqxj]/.test(clean)) return false;
  if (/(.)\1\1/.test(clean)) return false;                  // triple letters
  if (/[vjq]$/.test(clean)) return false;                    // truncated-sounding endings (Fablev)
  return true;
}
// Fit score (R-056): how well a name belongs to THIS brief. Model ordering
// is the strongest signal (it saw the brief); morpheme overlap, sound and
// length refine it. Range roughly 0..24; availability adds separately.
function fitScore(c, words, styleKey) {
  const s = c._clean;
  let score = Math.max(0, 12 - c._pos * 0.55);              // model's own ranking (metaphor fits score here)
  let overlap = 0;
  const sCons = s.replace(/[aeiou]/g, "");
  for (const w of words) {
    let i = 0; while (i < Math.min(w.length, s.length) && w[i] === s[i]) i++;
    if (i >= 4) overlap = Math.max(overlap, 4);              // keeps a brief root (brew~, groom~)
    else if (s.includes(w.slice(0, 5)) && w.length >= 5) overlap = Math.max(overlap, 3.5);
    else if (i >= 3) overlap = Math.max(overlap, 2);
    else {
      const wCons = w.replace(/[aeiou]/g, "");
      if (wCons.length >= 3 && sCons.includes(wCons.slice(0, 3))) overlap = Math.max(overlap, 2); // sound echo (caffiqa ~ coffee)
    }
  }
  score += overlap;
  const vowels = (s.match(/[aeiou]/g) || []).length;
  const ratio = vowels / Math.max(s.length, 1);
  if (ratio >= 0.32 && ratio <= 0.58) score += 3;            // easy to say
  else if (ratio >= 0.25 && ratio <= 0.65) score += 1;
  if (!/[bcdfghjklmnpqrstvwxz]{3,}/.test(s)) score += 1;     // no heavy clusters
  if (s.length >= 5 && s.length <= 9) score += 3;
  else if (s.length >= 4 && s.length <= 11) score += 1;
  if (GENERIC_SUFFIX.test(s) && overlap < 4) score -= 3;     // lazy keyword+suffix build
  // Literalism penalty (benchmark #2): fit is not literal. A name that is
  // just the keyword plus a generic tail (DentiCare, Chargestations,
  // ChatSpanish) is on-brief but unownable — demote it below coined fits.
  // Phrase/real-words styles get a smaller penalty: phrases are their point.
  const literal = words.some(w => w.length >= 4 && s.startsWith(w) && GENERIC_TAIL.test(s.slice(w.length)))
    || words.some(w => w.length >= 4 && s === w);
  if (literal) score -= (styleKey === "phrase" || styleKey === "realwords") ? 2 : 7;
  // Style shape is part of fit (R-057): a "short phrase" that arrives as
  // one fused compound, or a compound that arrives as a phrase, missed
  // the brief however relevant its roots are.
  const wordCount = String(c.name || "").trim().split(/\s+/).filter(Boolean).length;
  if (styleKey === "phrase") score += (wordCount >= 2 && wordCount <= 3) ? 4 : -12;
  else if (styleKey === "compound") score += wordCount === 1 ? 2 : -8;
  else if (styleKey === "realwords") score += wordCount <= 2 ? 1 : -5;
  else if (["brandable", "evocative", "alternate", "nonenglish"].includes(styleKey)) score += wordCount === 1 ? 1 : -5;
  return Math.round(score * 10) / 10;
}
const GENERIC_TAIL = /(care|hub|stations?|planners?|clinic|center|centre|shop|store|labs?|pro|go|up|ly|nest|base|spot|loop|forge|flow|wave|sync|wise|path|grid|lane|port|deck|hq|ify|ster|wise)$/;
// Suffix-soup gate (R-057). R-056 still emitted Bookara / Readova /
// Voltaze / Spangine / Dentuvae: a real root with a fashionable invented
// ending tacked on. Those endings are heavily penalised unless the whole
// name is a recognisable natural word or the ending is part of a brief
// word itself. Penalty is large enough that soup never beats clean names
// when alternatives exist.
const SOUP_ENDINGS = ["arae", "ara", "ova", "aze", "aza", "gine", "vae", "alis", "lora", "ique"];
const SOUP_NATURAL = new Set([
  "sahara", "mascara", "camera", "nova", "supernova", "casanova",
  "blaze", "glaze", "engine", "imagine", "larvae", "flora",
  "boutique", "unique", "antique", "critique", "physique",
]);
function soupPenalty(clean, words) {
  if (SOUP_NATURAL.has(clean)) return 0;
  for (const ending of SOUP_ENDINGS) {
    if (!clean.endsWith(ending) || clean.length <= ending.length + 2) continue;
    if (words.some(w => w.endsWith(ending) && clean.includes(w.slice(0, Math.max(4, w.length - ending.length))))) return 0;
    return 35;
  }
  return 0;
}
// Trademark-risk screen (R-056, expanded R-057 after NestleBite, WedVogue,
// Rapidash, ElectraV and Tomegle slipped through). Famous-brand tokens,
// publications and character/franchise names; some only risky inside their
// category. Flagged names are demoted below every clean alternative and
// carry a warning into the modal.
const BRAND_TOKENS = [
  ["theknot", ["wedd", "brid", "marri"]], ["knot", ["wedd", "brid", "marri"]],
  ["littlelibrary", ["book", "librar", "read"]],
  ["nestle", null], ["vogue", null], ["electra", null], ["elektra", null],
  ["google", null], ["amazon", null], ["netflix", null], ["spotify", null],
  ["airbnb", null], ["instagram", null], ["facebook", null], ["tiktok", null],
  ["disney", null], ["pixar", null], ["marvel", null], ["nike", null],
  ["adidas", null], ["lego", null], ["ikea", null], ["starbucks", null],
  ["mcdonald", null], ["pepsi", null], ["microsoft", null], ["samsung", null],
  ["shopify", null], ["paypal", null], ["venmo", null], ["snapchat", null],
  ["whatsapp", null], ["pinterest", null], ["linkedin", null], ["youtube", null],
  ["twitch", null], ["reddit", null], ["discord", null], ["pokemon", null],
  ["uber", ["ride", "taxi", "car", "charg", "ev"]], ["tesla", ["ev", "charg", "car", "electric"]],
  ["apple", ["tech", "app", "software", "phone"]], ["zoom", ["video", "meet", "call"]],
  ["slack", ["chat", "team", "work"]], ["notion", ["note", "productiv", "workspace"]],
  ["bazaar", ["wedd", "fashion", "brid"]], ["glamour", ["wedd", "fashion", "beauty"]],
  ["cosmopolitan", ["wedd", "fashion", "beauty"]],
];
// Character/franchise names that read as borrowed IP wherever they appear.
const CHARACTER_TOKENS = [
  "rapidash", "pikachu", "charizard", "bulbasaur", "squirtle", "eevee",
  "snorlax", "gengar", "mewtwo", "jigglypuff", "psyduck", "magikarp",
  "ponyta", "ninetales", "arcanine", "alakazam", "machamp", "gyarados",
  "dragonite", "tyranitar", "gardevoir", "flygon", "milotic", "salamence",
  "metagross", "rayquaza", "garchomp", "luxray", "roserade", "gallade",
  "darkrai", "shaymin", "arceus", "zoroark", "volcarona", "aegislash",
  "sylveon", "goodra", "decidueye", "incineroar", "primarina", "lucario",
  "greninja", "umbreon", "espeon", "vaporeon", "lapras", "onix",
];
const GLE_NATURAL = new Set(["giggle", "wiggle", "snuggle", "juggle", "struggle", "single", "jungle", "angle", "eagle", "beagle"]);
function brandRisk(clean, words) {
  const ctx = words.join(" ");
  for (const token of CHARACTER_TOKENS) if (clean.includes(token)) return token;
  for (const [token, contexts] of BRAND_TOKENS) {
    if (!clean.includes(token)) continue;
    if (!contexts || contexts.some(c => ctx.includes(c))) return token;
  }
  // Google-phonetic trap: coined -gle endings (Tomegle, Bookgle) borrow
  // Google's sound. Real English -gle words are exempt.
  if (/gle$/.test(clean) && clean.length >= 6 && !GLE_NATURAL.has(clean)) return "google-like -gle ending";
  if (/^(goo|gog|goog)/.test(clean) && /(gle|gly|glee)$/.test(clean)) return "google-like";
  return null;
}
// Pattern-diversity keys (R-057): cap repeated opening roots and closing
// tails per batch (Dent-/Gent-/Span-/Charge-, Haven/Nest/-ly/-fy...).
const TAIL_KEYS = ["haven", "nest", "ara", "ova", "aze", "gine", "vae", "alis", "lora", "ique", "hub", "labs", "lab", "flow", "wise", "path", "base", "spot", "loop", "forge", "wave", "sync", "grid", "lane", "port", "deck", "ster", "ify", "ora", "iva", "zen", "via", "ton", "lix", "ly", "fy", "ex", "ix", "ia", "io", "ai"];
function rootKey(clean, words) {
  for (const w of words) {
    const stem = w.slice(0, Math.min(6, w.length));
    if (stem.length >= 4 && clean.startsWith(stem.slice(0, 4))) return stem.slice(0, 4);
  }
  return clean.slice(0, 4);
}
function tailKey(clean) {
  for (const t of TAIL_KEYS) if (clean.endsWith(t) && clean.length > t.length + 2) return t;
  return clean.slice(-4);
}
function diversityPenalty(c, counts) {
  const r = counts.roots.get(c._root) || 0;
  const t = counts.tails.get(c._tail) || 0;
  return (r >= 3 ? (r - 2) * 10 : 0) + (t >= 3 ? (t - 2) * 10 : 0);
}
function notePattern(c, counts) {
  counts.roots.set(c._root, (counts.roots.get(c._root) || 0) + 1);
  counts.tails.set(c._tail, (counts.tails.get(c._tail) || 0) + 1);
}
// Availability bonus (R-057): +6 was too small against the fit spread, so
// strong available names (Zenmolar) buried below taken ones. +12 surfaces
// clean available names while a genuinely irrelevant available name
// (low fit) still loses to a strong-fit taken one.
const AVAIL_BONUS = { avail: 12, unknown: 3, taken: 0 };
function baseScore(c) { return c._fit - c._qualityPenalty; }
function composite(c) { return baseScore(c) + (AVAIL_BONUS[c._status] || 0); }
function greedyOrder(list, scoreFn) {
  const remaining = [...list];
  const counts = { roots: new Map(), tails: new Map() };
  const out = [];
  while (remaining.length) {
    let bestI = 0, bestScore = -Infinity;
    remaining.forEach((c, i) => {
      const sc = scoreFn(c) - diversityPenalty(c, counts);
      if (sc > bestScore || (sc === bestScore && c._fit > remaining[bestI]._fit)) { bestScore = sc; bestI = i; }
    });
    const [picked] = remaining.splice(bestI, 1);
    notePattern(picked, counts);
    out.push(picked);
  }
  return out;
}
function nearDupe(a, b) {
  if (a === b) return true;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  if (long.startsWith(short) && long.length - short.length <= 2) return true;
  // Shared 5-letter prefix with similar length: variants of one idea.
  if (short.length >= 6 && a.slice(0, 5) === b.slice(0, 5) && Math.abs(a.length - b.length) <= 2) return true;
  return false;
}
// Per-call creative angle so parallel calls don't converge — every angle is
// anchored to the brief (R-056); no angle may trade relevance for novelty.
const ANGLES = [
  "Angle for this batch: root blends — build names by blending or truncating meaningful words from the brief (keywords, description, industry terms, customer benefits) into fresh coined words.",
  "Angle for this batch: evocative metaphor — names drawn from imagery, feelings and outcomes in this business's world; a customer should sense what it does or how it feels.",
  "Angle for this batch: premium and confident — polished, established-feeling names still rooted in this brief's vocabulary and connotations.",
];
const PHRASE_ANGLES = [
  "Angle for this batch: verb-led phrases — two or three separate words with energy, like Swoon & Marry or Dollar Shave Club.",
  "Angle for this batch: image-led phrases — two or three separate words pairing a vivid image with the customer outcome.",
  "Angle for this batch: promise-led phrases — two or three separate words that state the feeling or result this business sells.",
];
const COMPOUND_ANGLES = [
  "Angle for this batch: benefit compounds — fuse a brief root with an unexpected benefit or image word into one word.",
  "Angle for this batch: metaphor compounds — fuse a brief root with a vivid metaphor word into one word.",
  "Angle for this batch: compressed compounds — truncate and fuse two meaningful brief words into one short ownable word.",
];
function angleFor(styleKey, i) {
  if (styleKey === "phrase") return PHRASE_ANGLES[i % PHRASE_ANGLES.length];
  if (styleKey === "compound") return COMPOUND_ANGLES[i % COMPOUND_ANGLES.length];
  return ANGLES[i % ANGLES.length];
}
export async function onRequestPost({ request, env }) {
  const t0 = Date.now();
  try {
    let b;
    try { b = await request.json(); } catch { return Response.json({ error: "bad json" }, { status: 400 }); }
    // Rotation (R-058): session-sticky weighted pick, next pool entry as
    // the single fallback. Legacy single-model when no pool resolves.
    const pool = resolvePool(env);
    let attempts;
    if (pool) {
      const picked = pickFromPool(pool, b.session);
      attempts = [picked, ...pool.filter(e => e !== picked)].slice(0, 2);
    } else {
      const provider = pickProvider(env);
      if (!provider) return Response.json({ source: "no-key", names: [] }, { status: 501 });
      attempts = [{ provider, model: env.AI_MODEL || provider.defModel }];
    }
    const count = Math.min(Math.max(b.count || 24, 6), 36);
    const asArr = v => Array.isArray(v) ? v : (v == null ? [] : [v]); // tolerate scalar shapes — a string keywords crashed .join with an uncaught TypeError (CF 1101)
    const likedArr = asArr(b.liked), avoidArr = asArr(b.avoid);
    const kwList = asArr(b.keywords).slice(0, 8);
    const keywords = kwList.join(", ");
    const kwChunks = kwList.map(k => String(k).toLowerCase().replace(/[^a-z0-9]/g, "")).filter(k => k.length >= 3);
    const style = STYLE_GUIDE[b.style] || STYLE_GUIDE.auto;
    const randomness = { low: "Stay close to the keywords — direct and relevant.", medium: "Balance relevance with creativity — inventive, but always recognisably about this business.", high: "Be highly creative — surprising metaphors and bold coinages, but every name must still trace back to this brief." }[b.randomness] || "";
    const baseTemp = b.randomness === "high" ? 1.15 : b.randomness === "low" ? 0.55 : 0.95;
    const excl = asArr(b.exclude).map(e => String(e).toLowerCase());
    const avoid = new Set([...avoidArr, ...likedArr].map(s => String(s).toLowerCase()));

    // Parallel fan-out with a soft deadline: smaller concurrent asks finish
    // far sooner than one giant call, and we never wait for the slowest
    // straggler once a usable pool has landed. Pool capped so model calls
    // + RDAP checks stay inside the subrequest budget.
    const calls = count <= 12 ? 2 : 3;
    // Oversample (R-057): a bigger pool checked deeper is how the first
    // batch finds available names that also fit. RDAP budget below keeps
    // calls + checks <= 49 subrequests regardless of pool size.
    const poolTarget = count <= 12 ? 40 : 72;
    const perCall = Math.ceil(poolTarget / calls);
    const maxTokens = perCall * 18 + 80; // names only, ~18 tokens per name
    const system = "You are a world-class brand naming expert. You invent short, brandable, original business names that fit the specific business in the brief — a name that could belong to any business is a failure, however clever it sounds.";
    const promptFor = i => [
      `Generate ${perCall} business name ideas.`,
      keywords ? `Keywords: ${keywords}.` : "",
      b.description ? `Business: ${b.description}` : "",
      `Style: ${style}.`,
      randomness,
      angleFor(b.style, i),
      b.maxLength ? `Each name must be at most ${b.maxLength} letters (excluding spaces).` : "Prefer names of 5-10 letters.",
      excl.length ? `Never use these words, prefixes or suffixes: ${excl.join(", ")}.` : "",
      likedArr.length ? `The user liked these names — generate more in a similar spirit, but not copies: ${likedArr.slice(0, 24).join(", ")}.` : "",
      avoid.size ? `Do NOT repeat any of these already-shown names: ${[...avoid].slice(0, 80).join(", ")}.` : "",
      `THE BRIEF IS EVERYTHING: every name must visibly connect to this business — its keywords${b.description ? ", its description above (weight it heavily)" : ""}, its industry, or the feeling its customer wants. Apply this test to each name before including it: could this name equally suit an unrelated business? If yes, discard it and invent a better-fitting one. A customer hearing the name should sense what the business is or how it feels.`,
      `HOW TO COIN: build invented names from meaningful parts — blend, truncate or echo real words from the brief's world (the way Spotify echoes "spot/identify", Zillow echoes "zillion/pillow", Kodak is short and snap-happy). Every coined name must be pronounceable on first reading and spellable after hearing it once. BANNED: random letter combinations, unpronounceable consonant clusters, names with no discernible link to the brief, keyword-plus-generic-suffix builds (keyword+hub, +ly, +nest, +pro, +go, +up, +labs, +flow, +wave, +sync, +base, +spot, +loop, +forge), and obvious dictionary compounds.`,
      `Domain availability matters, but never at the cost of fit: the winning name is available AND unmistakably for this business. Plain descriptive constructions are almost always already registered. Unless the style is Short phrase or Real words, at least two thirds of your names must NOT be plain dictionary compounds: use a distinctive twist rooted in the brief — compress or truncate a brief root, overlap syllables, respell readably, borrow a real foreign/industry root, or fuse the root with an unexpected concrete image (trail, plume, vine, harbour, beacon, dew, ember). If a name is just two common English words, or a keyword plus a common ending, assume it is taken and replace it. Meaningless letter-soup is banned however available it might be.`,
      `BANNED COMMON ENDINGS (usually taken, always forgettable): -way, -lane, -path, -hub, -lab, -flow, -wise, -nest, -haven, -ly, -fy, -ify, -go, -up, -pro, -base, -spot, -loop, -forge, -wave, -sync, -grid, -port, -deck, -ster, -ora, -iva, -zen, -via, -ton, -lix, -ex, -ix, -ia, -io, -ai, -eo, -vo, -ro, -lo, -za. Find a second element with actual meaning instead.`,
      `BANNED CONSTRUCTIONS: do not tack fashionable invented endings onto a root — no -ara, -arae, -ova, -aze, -aza, -gine, -vae, -alis, -lora or -ique endings (Bookara, Readova, Voltaze style). Every ending must be a real word part or a natural sound a founder would choose on purpose.`,
      `TRADEMARK SAFETY: never evoke famous brands, magazines, characters or franchises — nothing resembling Google, Nestlé, Vogue, Pokémon names, Disney, Nike or similar, and no coined -gle endings. If a name sounds like an existing famous brand, discard it.`,
      `PATTERN DIVERSITY: at most 3 names may share the same opening root and at most 3 the same closing tail. Vary roots, metaphors and constructions across the whole list — do not produce ten variations on one prefix or suffix.`,
      b.style === "phrase" ? `PHRASE SHAPE IS MANDATORY: every single name must be exactly two or three separate words (spaces included, ampersand allowed). One fused compound word is a failure for this style.` : "",
      b.style === "compound" ? `COMPOUND SHAPE IS MANDATORY: every single name must be exactly one fused word. Plain descriptive pairs (keyword + stations/clinic/shop/planners) are usually taken — fuse in an unexpected second element so the compound is ownable.` : "",
      `Order your list best-fit first — the names you would pitch to this founder first go at the top.`,
      `Rules: no hyphens, no numbers, no accented letters. Every name clearly different from the others — no variants of the same root.`,
      `Reply with ONLY a JSON array of name strings: ["NameOne","NameTwo"]`,
    ].filter(Boolean).join("\n");

    // Fan-out per attempt (R-058): all parallel calls use the session's
    // model. Partial success (>=1 call) never triggers fallback — no
    // double-spend. Only a total failure retries, once, on the next
    // pool entry. Soft deadlines per attempt; a dead attempt is
    // abandoned at 9s so fallback fits the frontend's 20s deadline, and
    // the whole generation fails fast by 16s to the local engine.
    let batches = [], usedEntry = attempts[0], fallback = false, callsMade = 0;
    for (let a = 0; a < attempts.length; a++) {
      const entry = attempts[a];
      const attemptStart = Date.now();
      const states = Array.from({ length: calls }, () => ({ done: false, ok: false, value: null }));
      const pending = states.map((st, i) =>
        callModel(entry.provider, entry.model, system, promptFor(i),
          Math.min(1.3, Math.max(0.3, baseTemp + [0, 0.18, -0.1][i % 3])), maxTokens)
          .then(v => { st.done = true; st.ok = true; st.value = v; },
                () => { st.done = true; st.ok = false; }));
      callsMade += calls;
      for (;;) {
        const done = states.filter(s => s.done);
        const okCount = states.filter(s => s.ok).length;
        const attemptElapsed = Date.now() - attemptStart;
        if (done.length === calls) break;
        if (okCount >= 2 && attemptElapsed >= 2500) break;  // enough pool; don't wait for a straggler
        if (okCount >= 1 && attemptElapsed >= 6000) break;  // one good batch beats a long wait
        if (okCount === 0 && a < attempts.length - 1 && attemptElapsed >= 9000) break; // dead model -> fallback
        if (okCount === 0 && Date.now() - t0 >= 16000) break; // fail fast, never wedge
        await Promise.race([Promise.allSettled(pending), sleep(200)]);
      }
      batches = states.filter(s => s.ok).map(s => s.value);
      if (batches.length) { usedEntry = entry; fallback = a > 0; break; }
    }
    if (!batches.length) {
      return Response.json({ error: "ai provider error", provider: attempts[0].provider.name, model: attempts[0].model, fallback: attempts.length > 1 }, { status: 502 });
    }
    const provider = usedEntry.provider, model = usedEntry.model;
    // Merge + dedupe + filter.
    const words = briefWords(kwList, b.description);
    const seen = new Set();
    let candidates = [];
    for (const batch of batches) batch.forEach((name, pos) => {
      const k = name.toLowerCase();
      const cleanKey = k.replace(/[^a-z0-9]/g, "");
      if (seen.has(cleanKey) || avoid.has(k) || avoid.has(cleanKey) || excl.some(e => k.includes(e))) return;
      if (b.maxLength && name.replace(/\s/g, "").length > b.maxLength) return;
      const clean = k.replace(/[^a-z0-9]/g, "");
      const minLen = b.maxLength && b.maxLength < 4 ? 3 : 4; // no fragments ("App", "Ren")
      if (clean.length < minLen) return;
      if (["app","web","pro","hub","lab","name","brand","shop","store","online","site","tech","cloud","data","media","group","best","top","one","all","new","free","easy","fast","smart"].includes(clean)) return;
      if (kwChunks.includes(clean)) return; // never echo a keyword
      if (/(.)\1\1/.test(clean)) return; // no triple-letter oddities ("Wexxxo")
      if (!pronounceable(clean)) return; // letter-soup gate (R-056)
      seen.add(cleanKey); candidates.push({ name, feedback: "", _clean: clean, _pos: pos });
    });
    // Score every candidate, then spend RDAP checks deep into the pool:
    // best clean fit first, pattern-diverse, near-duplicates penalised so
    // checks cover genuinely different names (R-057).
    const rdapBudget = Math.max(10, 49 - callsMade); // calls + checks <= 49 (free-plan limit 50), fallback calls counted
    candidates.forEach(c => {
      c._fit = fitScore(c, words, b.style);
      c._risk = brandRisk(c._clean, words);
      c._soup = soupPenalty(c._clean, words);
      c._qualityPenalty = c._soup + (c._risk ? 60 : 0);
      c._root = rootKey(c._clean, words);
      c._tail = tailKey(c._clean);
    });
    // Check selection balances fit with likely availability: literal
    // dictionary compounds score high on overlap but are usually taken,
    // so distinctive coined/metaphor candidates earn checks too.
    candidates.forEach(c => {
      const literal = words.some(w => w.length >= 4 && c._clean.startsWith(w));
      c._checkScore = baseScore(c)
        + (literal ? -6 : 3)
        + (GENERIC_SUFFIX.test(c._clean) || GENERIC_TAIL.test(c._clean) ? -5 : 0)
        + (c._clean.length >= 7 && c._clean.length <= 11 ? 2 : 0)
        + (/[zqxvj]/.test(c._clean) ? 1 : 0);
    });
    const checkOrder = greedyOrder(candidates, c => c._checkScore);
    const toCheck = [], demoted = [];
    for (const c of checkOrder) {
      const dupePenalty = toCheck.some(t => nearDupe(t._clean, c._clean));
      if (toCheck.length < rdapBudget && !dupePenalty) toCheck.push(c);
      else demoted.push(c);
    }
    // Fill leftover check budget from demoted candidates in fit order —
    // checking deeper is how available fits are found, never waste a slot.
    demoted.sort((a, z) => z._checkScore - a._checkScore);
    while (toCheck.length < rdapBudget && demoted.length) toCheck.push(demoted.shift());
    const statuses = await Promise.all(toCheck.map(c => checkCom(c._clean)));
    toCheck.forEach((c, i) => c._status = statuses[i]);
    demoted.forEach(c => c._status = "unknown");
    candidates = [...toCheck, ...demoted];

    // Tiered/quota ranking (R-057): order by fit x availability with
    // diversity caps, then guarantee the first batch surfaces the best
    // clean available names (target >=8 of 24) when the pool has them —
    // swapping in available fits above the fit floor, never soup, never
    // trademark risks, never irrelevant names.
    const ordered = greedyOrder(candidates, c => composite(c));
    const quota = Math.min(Math.ceil(count / 3), 12);
    const cleanAvail = c => c._status === "avail" && !c._risk && !c._soup && c._fit >= 8;
    let selected = ordered.slice(0, count);
    const rest = ordered.slice(count);
    let availInBatch = selected.filter(c => c._status === "avail").length;
    if (availInBatch < quota) {
      const swapIns = rest.filter(cleanAvail).sort((a, z) => z._fit - a._fit);
      for (const cand of swapIns) {
        if (availInBatch >= quota) break;
        // Replace the lowest-ranked non-available selected name.
        let replaceI = -1;
        for (let i = selected.length - 1; i >= 0; i--) {
          if (selected[i]._status !== "avail") { replaceI = i; break; }
        }
        if (replaceI < 0) break;
        rest.push(selected[replaceI]);
        selected[replaceI] = cand;
        rest.splice(rest.indexOf(cand), 1);
        availInBatch++;
      }
    }
    candidates = [
      ...greedyOrder(selected, c => composite(c)),
      ...greedyOrder(rest, c => composite(c)),
    ];
    const stats = {
      pool: candidates.length,
      available: candidates.filter(c => c._status === "avail").length,
      taken: candidates.filter(c => c._status === "taken").length,
      unknown: candidates.filter(c => c._status === "unknown").length,
      calls: callsMade, ms: Date.now() - t0, poolSize: pool ? pool.length : 1,
      checked: toCheck.length,
      soupDemoted: candidates.filter(c => c._soup).length,
      riskDemoted: candidates.filter(c => c._risk).length,
    };
    stats.takenFiltered = stats.taken; // back-compat for older frontends
    const out = candidates.slice(0, count)
      .map(c => ({ name: c.name, feedback: c.feedback, domainStatus: c._status, fit: c._fit, score: Math.round(baseScore(c) * 10) / 10, ...(c._soup ? { soup: true } : {}), ...(c._risk ? { risk: c._risk } : {}) }));
    return Response.json({ source: "ai", provider: provider.name, model, fallback, names: out, stats });
  } catch (e) {
    // Never hang, never 1101: clean JSON error, frontend falls back locally.
    return Response.json({ error: "ai provider error" }, { status: 502 });
  }
}
