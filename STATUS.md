# Namelix Clone / NameLama — STATUS
Last updated: 2026-12-10 (R-051 speed/flow/design rebuild)

## Current state
- Repo: https://github.com/dazzlitco/NameLama (public, main; renamed from dazzlitco/Zeonym by owner 2026-12-10, old URL 301-redirects) — every build step pushed. Source at `~/workspace/namelix-site/` (static site, no build step).
- **LIVE: https://zeonym.pages.dev/** (user's new Cloudflare Pages project "zeonym", 2026-12-06) — serves the full site; /api/domain verified working (200, fast); **/api/generate LIVE with AI** — owner added OPENROUTER_API_KEY + AI_PROVIDER=openrouter + AI_MODEL=openai/gpt-4o-mini and redeployed; verified 2026-12-06 ~13:38 PST returning source:"ai" via OpenRouter gpt-4o-mini (the earlier 501 "no-key" state is resolved).
- Mirror: https://dazzlitco.github.io/NameLama/ (GitHub Pages, same repo content, demo engine only — no /api functions).
- The old nameforge-9xh.pages.dev stopped resolving on 2026-12-06 and is superseded by the zeonym project.
- **BRAND: NameLama — namelama.com** (user decision 2026-12-10, R-048; RDAP-verified unregistered, no exact-name conflict). Replaces Zeonym (locked R-028, retired as unsuitable for a naming app; zeonym.com purchase was never confirmed). Repo rename DONE 2026-12-10 (dazzlitco/NameLama). Owner steps pending: buy namelama.com, attach custom domain.

## What the site is now
- Homepage (index.html): animated hero + working keyword form, live demo section (real generator inline), "Why a branded name?" (bubble cluster with real brand logos — Google centre + user-supplied Netflix, Alphabet, Roblox, Meta, Disney+, YouTube, DeepSeek, Spotify, Amazon — plus the live Shrink Ray widget), concepts gallery (4 AI brand boards), How it works, Style explorer, Brand studio, domain-checker strip, CTA, full footer.
- /app (app.html): centred wizard card on teal gradient — tabs Name Style (8 styles with examples) / Randomness (Safer/Balanced/More creative) / Brand Info / Settings (blacklist, max-length slider, 13 TLD toggles); settings + keywords persist (nl_prefs) and pre-fill; homepage hero carries keywords in and auto-starts. Results: 5-column mosaic of logo-preview cards (cards.js, shared with homepage demo), green ✓ .com badge / explicit taken label, heart save, hover/tap actions, more-info modal (feedback, exact + try/get/my + TLD domain list, US/UK/CA/AU/EU trademark links, logo handoff). Progressive batches: 24 immediately, up to 3 more auto-appended, explicit Generate-more end state; "Available .com only" filter; Saved view in same grid (nf_liked/nf_saved feed the AI prompt).
- Logo Maker (create-logo.html + logo.js): 36-icon library + letter mode, 12 palettes + custom colours, 10 typefaces, 6 layouts, 5 mark shapes, 4 backgrounds, fine-tune sliders, Shuffle/Undo, saved designs (localStorage zeonym_logos), 8 variations per render, font-embedded SVG/PNG exports (512/1024/2048), favicon + app icon, Copy SVG.
- Domain Search (domain-search.html): 9-TLD live checker (.com/.net via Verisign RDAP; others honestly "unknown") + similar-names generator.
- Privacy + Terms (privacy.html, terms.html): honest in-house drafts matching real data flows; lawyer pass still recommended before public launch.
- Footer identical on all 6 pages: 4 link columns, Dazzlit credit line, "© 2026 NameLama. All rights reserved." bar.
- Backend (functions/api/): generate.js v4 — multi-provider (9 providers via AI_PROVIDER/AI_MODEL; OpenRouter primary per user decision), 2–3 CONCURRENT model calls with 18s hard timeouts, no sequential top-up, RDAP checks capped to the subrequest budget (≤44 total), one response ranked available → unknown → taken (marked); domain.js — server RDAP batch (unconfirmed = "unknown", never guessed).
- All CSS/JS references carry ?v=47 version strings (R-051 bump).

## Latest: R-051 speed/flow/design rebuild (2026-12-10)
- Trigger: user complaint (very slow, awkward flow) + live Namelix benchmark (R-050: first cards ~3–5s, progressive streaming, wizard tabs, mosaic logo cards, more-info modal). Diagnosis: count=24 took 230s/HTTP 530 — one giant model call + sequential top-up + no provider timeout + subrequest-limit pressure.
- Rebuilt: generate.js v4 (parallel calls, hard timeouts, availability ranking, clean fast errors), wizard-card app with persistent settings, progressive batch streaming with explicit end state, shared cards.js mosaic design (app + homepage), more-info modal with prefix-variant domains + 5-register trademark links. Deliberately not copied: thematic pills, premium/sponsored cards, hover-only actions, unfiltered taken names.
- Earlier: R-049 NameLama rebrand (2026-12-10)
- Identity v2: geometric llama-head mark (amber muzzle/inner ears) in a petrol-teal squircle; two-tone wordmark "Name" ink / "Lama" teal; palette Lama Teal #0E6E7E / Teal Deep #0A4F5C / Teal Bright #1593A8 / Lama Amber #F2A81D / Lama Ink #0F2226 / Sand #F7F3EA / Mist #F2F6F5 (Available Green #17B978 kept); Space Grotesk + Inter unchanged. Masters in brand/namelama-*.svg, system in brand/BRAND.md, board at namelama-brand-board.html (project records). Zeonym v1 files kept for history.
- Applied to all 6 pages + CSS palette remap + default palette "NameLama Teal"; favicon → brand/namelama-icon.svg; contact emails privacy@namelama.com / legal@namelama.com; localStorage keys unchanged (zeonym_logos kept). Grep-verified zero user-visible "Zeonym" in site code.

## Earlier: R-045 full audit (2026-12-06)
- All JS syntax-checked; all JS↔HTML element references, data-logo and data-asset keys, chip values, internal links/anchors, CSS balance verified clean.
- Fixed: logo.js duplicate SVG gradient IDs (variation/saved cards rendered with the stage palette — now unique per SVG, Node-verified); app.html dead #saved anchor; asset version strings normalized to ?v=45.
- Also fixed in the addendum: generate.js crashed (CF 1101) when keywords arrived as a string instead of an array — asArr() coercion now guards keywords/exclude/avoid/liked.
- Open findings: app.html helper copy still says "— as on Namelix." (owner's copy call); favicon export doesn't embed fonts (letter-mode marks only); app.html aiMode latches off after one failed AI attempt per session (deliberate).

## Decisions on record
- AI: OpenRouter primary, one key, all models; 9 providers supported via env switches. Keep gpt-4o-mini during testing — production model decided only at public launch / first traffic (user, 2026-12-06).
- Brand: NameLama (2026-12-10); no domain extensions in logos/designs ("NameLama" only). Zeonym retired; earlier runners-up were Nymorphic, Akamark.
- Records (this file + RECORD_REGISTER.md) are mirrored in the repo root so any future AI can continue from them; never put secrets in them.

## Next steps (owner / pending)
1. Owner: buy namelama.com and attach it as the Cloudflare Pages custom domain (app intended at app.namelama.com). Repo rename to dazzlitco/NameLama already done 2026-12-10. Until the domain is attached, live URL stays zeonym.pages.dev.
2. Production model switch at public launch (parked until then).
3. Production outlined-vector NameLama wordmark (noted in brand/BRAND.md).
4. Known product gaps if building resumes: in-app multi-register trademark search; full brand-identity kit generator.
