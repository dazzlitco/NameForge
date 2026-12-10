# NameLama — START HERE

Business name generator: an original implementation of the Namelix (namelix.com) flow, built v1 on 2026-12-06. Brand: **NameLama** (namelama.com) since 2026-12-10 (R-048/R-049) — replaced Zeonym, the coined name locked 2026-12-06 and judged unsuitable for a naming app. Repo renamed to dazzlitco/NameLama on 2026-12-10; domain purchase and custom-domain attach are owner steps, pending at time of writing.

## Run it
Static site, no build step. Open `index.html` (homepage + domain search) and `app.html` (generator), or serve the folder with any static host (GitHub Pages, Cloudflare Pages, Netlify).

## What works
- Generator: keywords + description, styles (Auto, Brandable, Evocative, Short phrase, Compound, Alternate spelling, Non-English, Real words), randomness Low/Medium/High, exclusions, max length 5–25/None, TLD selection
- Domain check: .com/.net live via Verisign RDAP; other TLDs link out for verification
- Save ♥ / dislike learning (localStorage), logo previews, AI feedback, USPTO trademark link
- Domain search across 7 extensions on the homepage

## AI models + rotation
Generation runs server-side (`functions/api/generate.js`) through OpenRouter with one key (`OPENROUTER_API_KEY` in Cloudflare env vars — never in the repo). Since R-058 the app **rotates models per visitor session**: each session is assigned one model from a weighted pool and stays on it across batches, so fit quality can be compared model-by-model (the model used is shown in small muted text under the results status line). If every call on the assigned model fails, the generation retries once on the next pool model.

- **Starter pool** (active automatically with the OpenRouter key): `openai/gpt-4o-mini@2; anthropic/claude-sonnet-5.5@1; deepseek/deepseek-chat@1; google/gemini-3.6-flash@1` — i.e. ~40% of sessions on gpt-4o-mini, ~20% each on the others.
- **Customise** with the `AI_POOL` env var: semicolon-separated `model@weight` entries (weight optional, default 1), e.g. `AI_POOL=openai/gpt-4o-mini@2;anthropic/claude-sonnet-5.5@1`. Any OpenRouter model slug works with the same key. A single entry = that model only. `AI_POOL=off` disables rotation and restores the legacy single model (`AI_PROVIDER`/`AI_MODEL`).
- **Direct providers later:** prefix an entry with a provider name — `anthropic:claude-sonnet-5.5@1`, `deepseek:deepseek-chat@1`, `openai:gpt-4o-mini@1` — and add that provider's key env var (`ANTHROPIC_API_KEY`, `DEEPSEEK_API_KEY`, `OPENAI_API_KEY`, …). Entries whose key is missing are skipped automatically.

## Continue from here
Read `STATUS.md` for current state and open items, and `RECORD_REGISTER.md` for the build history (R-001 onwards).
