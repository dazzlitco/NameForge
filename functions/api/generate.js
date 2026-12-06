// POST /api/generate — AI name generation (the Namelix-style core)
// Runs on Cloudflare Pages Functions. Requires env OPENAI_API_KEY (secret, never in repo).
// Body: {keywords:[], description, style, randomness, exclude:[], maxLength, count, liked:[]}
// Returns: {names:[{name, feedback}], source:"ai"} or 501 {source:"no-key"} so the
// frontend can fall back to the local rules engine (e.g. on GitHub Pages).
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
export async function onRequestPost({ request, env }) {
  if (!env.OPENAI_API_KEY) {
    return Response.json({ source: "no-key", names: [] }, { status: 501 });
  }
  let b;
  try { b = await request.json(); } catch { return Response.json({ error: "bad json" }, { status: 400 }); }
  const keywords = (b.keywords || []).slice(0, 8).join(", ");
  const count = Math.min(Math.max(b.count || 24, 6), 48);
  const style = STYLE_GUIDE[b.style] || STYLE_GUIDE.auto;
  const randomness = { low: "Stay close to the keywords — direct and relevant.", medium: "Balance relevance with creativity.", high: "Be highly creative and abstract — surprising, startup-style names." }[b.randomness] || "";
  const liked = (b.liked || []).slice(0, 20);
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
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: b.randomness === "high" ? 1.1 : b.randomness === "low" ? 0.5 : 0.85,
      messages: [
        { role: "system", content: "You are a world-class brand naming expert, the kind of engine behind Namelix. You invent short, brandable, original business names." },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) return Response.json({ error: "ai provider error", status: res.status }, { status: 502 });
  const data = await res.json();
  let names = [];
  try {
    const text = data.choices[0].message.content.replace(/```json|```/g, "").trim();
    names = JSON.parse(text).filter(x => x && x.name).map(x => ({ name: String(x.name).trim(), feedback: String(x.feedback || "").trim() }));
  } catch { return Response.json({ error: "ai parse error" }, { status: 502 }); }
  // Server-side hygiene: dedupe, length cap, exclusion enforcement
  const excl = (b.exclude || []).map(e => String(e).toLowerCase());
  const seen = new Set();
  names = names.filter(n => {
    const k = n.name.toLowerCase();
    if (seen.has(k) || excl.some(e => k.includes(e))) return false;
    if (b.maxLength && n.name.replace(/\s/g, "").length > b.maxLength) return false;
    seen.add(k); return true;
  });
  return Response.json({ source: "ai", names });
}
