# CLAUDE.md — KWIZ.LIVE website

The marketing site for KWIZ.LIVE (https://kwiz.live), split out of `/home/asim/kwiz/app`
(`landing/`). Static HTML, no build. The game is `/home/asim/kwiz/app`, the admin panel
`/home/asim/kwiz/operator`.

- **Look: Showdown, same as the game.** Cream halftone ground (`#FFF1D0`), 3px ink
  (`#14142B`) outlines, hard offset shadows, Lilita One + Nunito, Press Start 2P for short caps
  labels. Inline SVG icons, no emoji.
- **The core message is neighbourhood play.** KWIZ's USP is playing the people near you: the
  "Near you" list, the Clans map (topics as landmarks, crown holders) and city clans. Every
  section leads with it; the rest of the game (lifelines, any topic, ranks) supports it. KWIZ is
  global ("Play anywhere"): Near you works everywhere, while the clan maps and city ladders open
  country by country (app_config `clan_countries`, today AU, NZ, UK, Ireland, Canada); name them
  as the first countries, "with more on the way". Privacy claims must stay true: location is
  opt-in, others see the city only (never the suburb or coordinates), and showing the city,
  nearby challenges and "Show me in Discover" are toggles in Profile → Settings.
- **The other highlights:** Rooms (`#rooms`), open and private: open rooms near you (any host
  can open one; listed closest first, auto-start countdown at 3 players, quick lines only),
  private ones by link or code, Tug of War team rooms for KWIZ+ hosts. Scheduling ("Friday at 8") is
  an Operator switch (`room_scheduling_enabled`, code default off) plus per-host limits; on
  prod since 2026-12-06 it's ON for KWIZ+ only (`room_free_scheduled` 0, `room_plus_scheduled`
  5), so the site says "with KWIZ+". Check prod before changing the claim; an open room can't
  be scheduled. Room sizes change in the
  Operator, so say "6 free, more with KWIZ+", not a number and championships (`#events`: KWIZ Live event nights,
  the Champion plate, monthly clan seasons, topic crowns). No cadence ("weekly", "every night")
  the game doesn't schedule. Ads aren't marketing copy.
- **App screens are real captures** (`img/`, from `scripts/capture-app.mjs` against the game's
  local stack). Recapture when the Clans tab changes; don't hand-draw the map.
- **The logo is `kwiz-logo.svg`** (pink bolt on a yellow tile). Pages inline the same drawing
  (`viewBox="40 40 432 432"`); the game's `LogoIcon.jsx` uses it too. Keep them identical.
- **The game is Android-only and not on Play yet.** No "play in the browser", PWA or
  play.kwiz.live links (play.kwiz.live is retired).
- **Share-link landing pages:** `c/` (a challenge, kwiz.live/c/<token>) and `i/` (an invite,
  /i/<code>), one page each (nginx sends every /c/… and /i/… to it), filled in by `link.js` +
  `link.css` from the public `GET https://api.kwiz.live/api/links/c/<token>` | `/i/<code>`
  (Quizup `backend/routes/links.js`). Nothing playable: who sent it, then the official Google Play
  badge (`img/google-play-badge.png`) with the link in the install referrer
  (`&referrer=c%3D<token>`), so the app opens it after the install. iPhone gets "Coming soon to
  iPhone" + the waitlist. With KWIZ installed, Android opens these links in the app instead
  (App Links: `.well-known/assetlinks.json`, checked in CI by `scripts/check-assetlinks.mjs`; see
  Quizup `docs/android.md` → App Links). `noindex`, and robots.txt disallows them. CTAs are the `.store-cta` "Coming soon to Google Play" sticker; at
  launch turn it into a link to the Play listing (see the comment in `index.html`).
- Claims about the game (ranks, XP thresholds, lifelines, dock tabs, the deletion flow) must
  match the game. Check `Quizup/backend/services/configService.js` and `Profile.jsx`.
- `index.html` is large (~50 KB). Grep for the section, then read with an offset.
- **Fonts are self-hosted** (`fonts/`, `fonts.css`): the same files the game bundles. No Google
  Fonts link; the CSP only allows `font-src 'self'`.
- **The launch waitlist** form (`#notify` in the CTA) posts to `https://api.kwiz.live/api/waitlist`
  (`Quizup/backend/routes/waitlist.js`; locally `localhost:3001`). The CSP's `connect-src` allows
  that origin. The privacy policy's `#waitlist` item covers it.
- **Analytics: self-hosted Umami** (analytics.nestory.homes, shared with Nestory), loaded by
  `analytics.js` on every page. Off until `WEBSITE_ID` is set and off anywhere but kwiz.live.
  Events: `data-umami-event` attributes plus `waitlist-signup`. The CSP allows the Umami host in
  `script-src` and `connect-src`; the privacy policy's "Website visits" item covers it.
- Legal pages (privacy, terms, account deletion, community guidelines, child safety,
  contact) share `legal.css`. Bump "Last updated" when their content changes, and add new
  pages to `sitemap.xml`.
- Deploy: push to `main` → GitHub Actions → GHCR → Coolify. The image copies the whole repo
  (`.dockerignore` keeps plumbing out), so new files ship without touching the Dockerfile.
  Runbook: `Quizup/docs/deployment.md`.
