# Namelix Clone / Zeonym — STATUS
Last updated: 2026-12-06 ~13:40 PST (R-045 audit)

## Current state
- Repo: https://github.com/dazzlitco/NameForge (public, main) — every build step pushed. Source at `~/workspace/namelix-site/` (static site, no build step).
- **LIVE: https://zeonym.pages.dev/** (user's new Cloudflare Pages project "zeonym", 2026-12-06) — serves the full site; /api/domain verified working (200, fast). **/api/generate returns 501 "no-key"**: the zeonym project does NOT yet have the AI env vars — owner must add OPENROUTER_API_KEY + AI_PROVIDER=openrouter + AI_MODEL=openai/gpt-4o-mini and redeploy; until then /app and the homepage demo fall back to the local engine by design.
- Mirror: https://dazzlitco.github.io/NameForge/ (GitHub Pages, same repo content, demo engine only — no /api functions).
- The old nameforge-9xh.pages.dev stopped resolving on 2026-12-06 and is superseded by the zeonym project.
- **BRAND LOCKED (R-028): Zeonym — zeonym.com** (re-verified available at lock; user purchasing — purchase NOT yet confirmed, no custom domain attached yet).

## What the site is now
- Homepage (index.html): animated hero + working keyword form, live demo section (real generator inline), "Why a branded name?" (bubble cluster with real brand logos — Google centre + user-supplied Netflix, Alphabet, Roblox, Meta, Disney+, YouTube, DeepSeek, Spotify, Amazon — plus the live Shrink Ray widget), concepts gallery (4 AI brand boards), How it works, Style explorer, Brand studio, domain-checker strip, CTA, full footer.
- /app (app.html): Namelix-style generator — independently scrolling control panel, progress panel + skeleton cards during generation, name cards with availability badge, Like/Dislike/Save (localStorage nf_liked / nf_saved; liked+saved names feed the AI prompt), Namecheap domain links, More-info expander (feedback, per-TLD checks, USPTO screen link, logo handoff). AI-first via /api/generate with local-engine fallback; R-042 speed pass (max 2 rounds, capped tokens/feedback, 3.5s RDAP timeouts).
- Logo Maker (create-logo.html + logo.js): 36-icon library + letter mode, 12 palettes + custom colours, 10 typefaces, 6 layouts, 5 mark shapes, 4 backgrounds, fine-tune sliders, Shuffle/Undo, saved designs (localStorage zeonym_logos), 8 variations per render, font-embedded SVG/PNG exports (512/1024/2048), favicon + app icon, Copy SVG.
- Domain Search (domain-search.html): 9-TLD live checker (.com/.net via Verisign RDAP; others honestly "unknown") + similar-names generator.
- Privacy + Terms (privacy.html, terms.html): honest in-house drafts matching real data flows; lawyer pass still recommended before public launch.
- Footer identical on all 6 pages: 4 link columns, Dazzlit credit line, "© 2026 Zeonym. All rights reserved." bar.
- Backend (functions/api/): generate.js — multi-provider (9 providers via AI_PROVIDER/AI_MODEL; OpenRouter primary per user decision), v3 availability-first generation (server RDAP filter, brandability ranking, domainStatus + stats); domain.js — server RDAP batch (unconfirmed = "unknown", never guessed).
- All CSS/JS references carry ?v=45 version strings (R-045 normalization).

## Latest: R-045 full audit (2026-12-06)
- All JS syntax-checked; all JS↔HTML element references, data-logo and data-asset keys, chip values, internal links/anchors, CSS balance verified clean.
- Fixed: logo.js duplicate SVG gradient IDs (variation/saved cards rendered with the stage palette — now unique per SVG, Node-verified); app.html dead #saved anchor; asset version strings normalized to ?v=45.
- Open findings: zeonym project env vars (above); app.html helper copy still says "— as on Namelix." (owner's copy call); favicon export doesn't embed fonts (letter-mode marks only); app.html aiMode latches off after one failed AI attempt per session (deliberate).

## Decisions on record
- AI: OpenRouter primary, one key, all models; 9 providers supported via env switches. Keep gpt-4o-mini during testing — production model decided only at public launch / first traffic (user, 2026-12-06).
- Brand: Zeonym locked; no domain extensions in logos/designs ("Zeonym" only). Runners-up were Nymorphic, Akamark.
- Records (this file + RECORD_REGISTER.md) are mirrored in the repo root so any future AI can continue from them; never put secrets in them.

## Next steps (owner / pending)
1. Add the AI env vars to the zeonym Cloudflare Pages project + redeploy, then re-verify /api/generate live end-to-end (incl. timing vs R-042).
2. Confirm zeonym.com purchase; then attach as custom domain (app intended at app.zeonym.com), optionally rename the GitHub repo NameForge → Zeonym.
3. Production model switch at public launch (parked until then).
4. Production outlined-vector Zeonym wordmark (noted in brand/BRAND.md).
5. Known product gaps if building resumes: in-app multi-register trademark search; full brand-identity kit generator.
