# Namelix Clone / NameLama — STATUS
Last updated: 2026-12-10 (R-054 guided step flow + verification fixes)

## Current state
- Repo: https://github.com/dazzlitco/NameLama (public, main; renamed from dazzlitco/Zeonym by owner 2026-12-10, old URL 301-redirects) — every build step pushed. Source at `~/workspace/namelix-site/` (static site, no build step).
- **LIVE: https://namelama.pages.dev/** (Cloudflare Pages project renamed/recreated for the NameLama brand, 2026-12-10; zeonym.pages.dev now NXDOMAIN) — serves the full site; deployed files verified byte-identical to repo. Env vars: user confirmed 2026-12-10 ~05:23 PST they are live on the namelama project; NOTE direct POSTs to /api/generate at ~05:20 PST returned 501 {"source":"no-key"} — if vars were added after that or set on Preview only, a redeploy is needed for them to take effect. Re-test /api/generate after each push until source:"ai" is seen on namelama.pages.dev.
- Mirror: https://dazzlitco.github.io/NameLama/ (GitHub Pages, same repo content, demo engine only — no /api functions).
- Old addresses nameforge-9xh.pages.dev and zeonym.pages.dev no longer resolve; namelama.pages.dev is the live one.
- **BRAND: NameLama — namelama.com** (user decision 2026-12-10, R-048; RDAP-verified unregistered, no exact-name conflict). Replaces Zeonym (locked R-028, retired as unsuitable for a naming app; zeonym.com purchase was never confirmed). Repo rename DONE 2026-12-10 (dazzlitco/NameLama). Owner steps pending: buy namelama.com, attach custom domain.

## What the site is now
- Homepage (index.html): animated hero + working keyword form, live demo section (real generator inline), "Why a branded name?" (bubble cluster with real brand logos — Google centre + user-supplied Netflix, Alphabet, Roblox, Meta, Disney+, YouTube, DeepSeek, Spotify, Amazon — plus the live Shrink Ray widget), concepts gallery (4 AI brand boards), How it works, Style explorer, Brand studio, domain-checker strip, CTA, full footer.
- /app (app.html): centred wizard card on teal gradient — GUIDED STEPS (R-054): 1 Brand Info → 2 Name Style (8 styles with examples) → 3 Randomness (Safer/Balanced/More creative) → 4 Settings (optional; blacklist, max-length slider, 13 TLD toggles) → Generate on final step only; numbered indicator + progress bar, Next/Back, Enter=Next, no skipping ahead; settings + keywords persist (nl_prefs) pre-selected; homepage hero keywords land on Step 2 with NO auto-generation in and auto-starts. Results: 5-column mosaic of logo-preview cards (cards.js, shared with homepage demo), green ✓ .com badge / explicit taken label, heart save, hover/tap actions, more-info modal (feedback, exact + try/get/my + TLD domain list, US/UK/CA/AU/EU trademark links, logo handoff). Progressive batches: 24 immediately, up to 3 more auto-appended, explicit Generate-more end state; "Available .com only" filter; Saved view in same grid (nf_liked/nf_saved feed the AI prompt).
- Logo Maker (create-logo.html + logo.js): 36-icon library + letter mode, 12 palettes + custom colours, 10 typefaces, 6 layouts, 5 mark shapes, 4 backgrounds, fine-tune sliders, Shuffle/Undo, saved designs (localStorage zeonym_logos), 8 variations per render, font-embedded SVG/PNG exports (512/1024/2048), favicon + app icon, Copy SVG.
- Domain Search (domain-search.html): 9-TLD live checker (.com/.net via Verisign RDAP; others honestly "unknown") + similar-names generator.
- Privacy + Terms (privacy.html, terms.html): honest in-house drafts matching real data flows; lawyer pass still recommended before public launch.
- Footer identical on all 6 pages: 4 link columns, Dazzlit credit line, "© 2026 NameLama. All rights reserved." bar.
- Backend (functions/api/): generate.js v5 (R-053) — multi-provider (9 providers via AI_PROVIDER/AI_MODEL; OpenRouter primary per user decision), 2–3 CONCURRENT names-only model calls (feedback is local now) with 18s hard timeouts + soft deadlines (proceed on ≥2 calls at 2.5s; RDAP stragglers unknown past 1.6s), pool ≈48 for count=24, RDAP checks capped so calls+checks ≤49 subrequests, availability-first coined-name prompt, one response ranked available → unknown → taken (marked). Measured live 2026-12-10: count=24 server 2.3–3.1s (was ~4.5s), available shown fitness 17/24 + coffee 12/24 final runs (was 1/24 + 8/24 baseline); yield varies by run. domain.js — server RDAP batch (unconfirmed = "unknown", never guessed).
- All CSS/JS references carry ?v=50 version strings (R-054 bump). App results are globally ranked (available block first across batches), unknown domain statuses resolve in the background via batched /api/domain?names= (R-054), Cancel sits in the results header while generating and lands visible below the sticky bar (scroll-margin, R-054), wizard footer is sticky with Back/Next/Generate.

## Latest: R-054 guided step flow + R-053 verification fixes (2026-12-10) — see RECORD_REGISTER R-054
- User directive: no sharp jump from seed keywords to generation — Step 1 Brand Info → Step 2 Name Style → Step 3 Randomness → Step 4 Settings (optional) → Generate only on the final step; hero keywords land on Step 2, no auto-generation. Also fixed: Cancel clipped under sticky bar (scroll-margin-top), "check" badges never resolving (background batched resolution + count/re-rank updates), local feedback boilerplate/wrong (factually checked, keyword-root aware), ranking-banner layout shift (overlay pill), appending pauses behind open modal. jsdom 42/42 pass. Assets ?v=50.

## Earlier: R-053 tuning pass (2026-12-10) — see RECORD_REGISTER R-053 for measurements
- Speed: names-only model output + soft deadlines; count=24 server ~4.5s → 2.3–3.1s live. Availability: bigger pool (48), coined-name prompt, near-dupe suppression; fitness 1/24 → 17/24 available final run, coffee 8/24 → 12/24. UX: global ranking insertion, results-area Cancel, sticky wizard generate footer. Commits 8bef779 + ed03c3f, ?v=49, live-verified API; Chrome perceived-timing check still parent's to run.

## Earlier: R-052 live generation hang — diagnosed + fixed (2026-12-10)
- Live test at namelama.pages.dev: generation stalled in "Ranking available names first…" (coffee shop 0 cards/6 min; fitness app 3 taken cards then stall). Root cause reproduced in jsdom: cards.js lookFor() used signed >> on an unsigned hash → negative icon index for ~50% of names → iconSVG threw inside renderBatch → startGenerate (no try/finally) left the spinner running forever. Fixed with unsigned >>> shifts.
- Hardening: per-card render containment, owner-token batch loading, 21s hard deadline race on the AI fetch (never-settling fetch falls through to local names), guaranteed terminal state in finally, Generate→Cancel button with real cancellation, bounded local batching (attempts + wall-clock), RDAP/modal domain deadlines.
- Also fixed: no Register link for registered domains in the modal; Save pill no longer overlaps Domains; mosaic 5 cols from 1100px; quality floor both paths (min 4 letters, generic-fragment blocklist, keyword-echo rejected — no more "App"/"Ren").
- Tests: jsdom frontend harness (501→254ms first cards/96 terminal; AI 300ms→334ms; AI 500→157ms; RDAP hang→102ms; fetch-never-settles→21.2s deadline, terminal) + server harness (AI 300ms→389ms ranked; provider 500→502/1ms; provider hang→502/18s; no-key→501; RDAP hang→200/3.7s). Live re-test in user's Chrome still required to claim speed fixed.

## Earlier: R-051 speed/flow/design rebuild (2026-12-10)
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
1. Owner: buy namelama.com and attach it as the Cloudflare Pages custom domain (app intended at app.namelama.com). Repo rename to dazzlitco/NameLama already done 2026-12-10. Until the domain is attached, live URL stays namelama.pages.dev.
2. Production model switch at public launch (parked until then).
3. Production outlined-vector NameLama wordmark (noted in brand/BRAND.md).
4. Known product gaps if building resumes: in-app multi-register trademark search; full brand-identity kit generator.
