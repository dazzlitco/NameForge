# Namelix Clone — STATUS
Last updated: 2026-12-06 08:47 PST

## Current state
- v1 BUILT, PUSHED and LIVE: repo https://github.com/dazzlitco/NameForge (public, main); GitHub Pages preview https://dazzlitco.github.io/NameForge/ (demo engine only). REAL LIVE APP: https://nameforge-9xh.pages.dev/ on Cloudflare Pages with AI generation via OpenRouter (R-008).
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

## v2 AI backend — LIVE (2026-12-06, R-008)
- Deployed on Cloudflare Pages: https://nameforge-9xh.pages.dev/ (user deployed; env: OPENROUTER_API_KEY secret, AI_PROVIDER=openrouter, AI_MODEL=openai/gpt-4o-mini).
- Verified end-to-end by Muse: /api/generate returns real AI names via OpenRouter (source:"ai"), two styles + liked-names learning tested; /api/domain works. App is fully functional; local demo engine is now only an unreachable-API fallback.
- GitHub Pages preview (dazzlitco.github.io/NameForge) still runs the demo engine — Cloudflare is the live one.
- Model can be switched anytime via AI_MODEL in Cloudflare (no code change).
- Providers supported (R-009): 9 — openrouter, openai, anthropic, gemini, deepseek, mistral, qwen, xai (Grok), llama (via Groq, GROQ_API_KEY/LLAMA_API_KEY). To use a direct provider: add its key in Cloudflare Production env + set AI_PROVIDER to its name + AI_MODEL to a model slug, then redeploy.

## Not yet done / open
- Final brand name + domain — user's decision, now the FIRST priority (user, 2026-12-06). Naming Round 3 (R-013): user's own list, 54/55 .com RDAP-verified available; every finalist except Zeonym has since been removed on user-flagged, verified conflicts (R-016–R-022) — Zeonym is now the SOLE surviving finalist, zeonym.com re-verified available 2026-12-06 ~19:33 UTC (see DOMAIN_NAMES.md). When chosen + purchased: full rebrand (site copy, repo, Cloudflare custom domain).
- Production model — DECIDED (user, 2026-12-06): keep gpt-4o-mini through testing; choose the production model only at public launch / first traffic.
- Trademark screen is an outbound USPTO link, not an in-app multi-register search (Namelix checks 5 registers).
- Logo previews are simple generated monogram/gradient marks, not a full Brandmark-style logo maker.
- No server-side AI model; generation is a client-side rules engine.
