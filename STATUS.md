# Namelix Clone — STATUS
Last updated: 2026-12-06 08:47 PST

## Current state
- v1 BUILT, PUSHED and LIVE: repo https://github.com/dazzlitco/NameForge (public, main, commit 39b51b5, 7 files incl. README/STATUS/RECORD_REGISTER in root); live preview https://dazzlitco.github.io/NameForge/ verified 2026-12-06 (all pages 200, byte sizes match local).
- Source at `~/workspace/namelix-site/` (no build step, static site).
- Placeholder brand: **NameForge** — final brand name/domain is the user's to choose; do not treat NameForge as locked.
- Original implementation of the Namelix flow — no Namelix code, copy, logo or proprietary model used.

## What works in v1
- Homepage: hero keyword form (deep-links to app.html?keywords=…), how-it-works, all-styles section, domain search section.
- Generator app: keywords + business description, 8 style chips (Auto + Brandable, Evocative, Short phrase, Compound, Alternate spelling, Non-English, Real words — Namelix's 9th is "All styles", covered by Auto), randomness Low/Medium/High, exclude list, max length slider 5–25 / None, domain TLD selection (.com .co .io .ai .app .org .net).
- Generation engine tested in Node: all styles produce varied names (15–46 unique per 50 draws depending on style).
- Domain check: .com/.net live via Verisign RDAP (verified: google.com → 200 registered, nonsense name → 404 likely available); other TLDs honestly labelled "Check availability" with a registrar link, never invented.
- Per-name: generated logo preview (deterministic gradient + monogram), AI feedback text, Save ♥ (localStorage) / Dislike, USPTO trademark screen link, registrar register link.
- Learning: saved names bias the endings of the next batch; disliked names are excluded.
- Saved names view; domain search page section checking 7 extensions.

## v2 AI backend (2026-12-06, R-006)
- Built: `functions/api/generate.js` (LLM-powered generation, Namelix-style) + `functions/api/domain.js` (server-side RDAP batch). Frontend tries the API first, local engine is fallback only.
- Multi-provider upgrade DONE (R-007): openrouter / openai / gemini / deepseek / anthropic, AI_PROVIDER + AI_MODEL env switches, all 5 routes mock-tested. Provider DECISION (user, 2026-12-06): OpenRouter primary.
- BLOCKED on two user inputs: (1) an OpenRouter API key to set as Cloudflare env secret OPENROUTER_API_KEY — never in the repo; (2) deploy on Cloudflare Pages, because GitHub Pages cannot run backend Functions. Until then the live preview still runs the demo engine.

## Not yet done / open
- Final brand name + domain — user's decision. When chosen: rebrand, then optionally move from GitHub Pages to Cloudflare Pages + custom domain.
- Trademark screen is an outbound USPTO link, not an in-app multi-register search (Namelix checks 5 registers).
- Logo previews are simple generated monogram/gradient marks, not a full Brandmark-style logo maker.
- No server-side AI model; generation is a client-side rules engine.
