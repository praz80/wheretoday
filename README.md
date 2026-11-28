# WhereToday? — the daily geography game

**One mystery place every day. Three clues. One pin. How close can you land?**

WhereToday? is a daily location-guessing game built with **Devvit Web** for
the **Reddit Game of the Day Hackathon 2026**. Every day the whole community
gets the *same* hidden place somewhere on Earth. You read a ladder of three
clues, drop a pin on a hand-drawn paper-style world map, and score up to
5,000 points for accuracy — the fewer clues you need, the more you keep.

- 🗓️ **A fresh round daily**, seeded by the date — identical for every player
- 🔄 **Four rotating round types** by weekday: Pin the City (Mon/Wed/Fri),
  Country Bonus (Tue/Thu, +750 pts for landing in range), Landmark Saturday
  (clue 2 free, stricter scoring), Hard Sunday (tight scoring, pricey clues)
- 🔥 **Streaks** with one automatic freeze per month, and a **passport** that
  collects a stamp for every country you find (within 500 km)
- 🏆 **Daily leaderboard + community totals** per subreddit, stored in Redis
- 📍 **122 places** in the bank (including 10 Indonesian cities), each with a
  hand-written 3-clue ladder — about four months of daily rounds

## How to play

1. Open today's WhereToday? post and tap **Play today's round**.
2. Clue 1 is free. Reveal clues 2 and 3 only if you need them — each one
   multiplies your maximum score down (the exact cost is shown on the clue).
3. Tap or drag on the map to place your pin, then **Lock in my guess**.
4. The answer is revealed with your distance in km and your points. Copy the
   emoji result card into the comments and compare with the community.

Only your **first** lock-in of the day counts for your streak, passport and
the leaderboard; replaying a day is practice.

## The daily seed

The place of the day is fully deterministic — no database lookup, no admin:

```
placeIndex = FNV-1a-32("WhereToday?" + "YYYY-MM-DD") mod 122
```

Client and server run the same hash over the same bank, so everyone on Earth
gets the same place on the same date, and any past post stays playable with
its original place. The round type is a pure function of the date's UTC
weekday. (Verified: the TypeScript server port and the original browser
prototype produce identical picks, modes and scores for all 424 dates from
2026-01-01 to 2027-02-28.)

## Architecture

The layout mirrors Reddit's official `devvit-template-react` (Devvit
0.15.x), with one deliberate difference: the client is **vanilla JavaScript**
(no React/Tailwind), because the game was prototyped as a dependency-free
page and its design/code are kept intact.

```
devvit.json            App config: entrypoints, server, menu, triggers, scheduler
package.json           @devvit/start + @devvit/web 0.15.4, Hono, Vite
vite.config.ts         Just the devvit() plugin
src/
  client/
    splash.html/.js/.css   Inline post view: today's round + Play button
    game.html              Expanded game page
    game.js                Game logic (map, clues, scoring, streaks) + server sync
    places.js              The 122-place bank — single source of truth
    style.css              Paper-map / passport aesthetic
  server/
    index.ts               Hono app (serve() from @devvit/web/server)
    routes/api.ts          /api/state, /api/play, /api/leaderboard
    routes/menu.ts         Moderator menu: "Create a new WhereToday? post"
    routes/triggers.ts     onAppInstall -> creates the first post
    routes/scheduler.ts    Daily cron -> creates the new day's post (00:05 UTC)
    core/post.ts           submitCustomPost() with the day's title
    core/store.ts          Redis data layer (keys below)
  shared/
    api.ts                 Request/response types shared by client + server
    logic.ts               Pure game rules (modes, scoring, streaks) — TS port
    places.ts              GENERATED server copy of the bank (tools/gen-places.mjs)
tools/gen-places.mjs     Regenerates src/shared/places.ts from src/client/places.js
```

### API endpoints

| Endpoint | What it does |
| --- | --- |
| `GET /api/state?date=YYYY-MM-DD` | The day's mode + clue ladder (never the answer's coordinates), the caller's saved play if any, streak/passport, top-10 leaderboard, community totals |
| `POST /api/play` `{date, guessLat, guessLon, cluesUsed}` | Locks a guess. **The server recomputes distance and score from the coordinates** — client-computed scores are never trusted. First play of a date counts; replays return the saved result |
| `GET /api/leaderboard?date=YYYY-MM-DD` | Top 25 + community totals |

### Data model (Redis)

Devvit Redis is **siloed per app installation (per subreddit)**, so each
community has its own game universe:

| Key | Type | Contents |
| --- | --- | --- |
| `wt:user:<username>` | hash | field `store`: the player's streak/passport/results JSON (same shape as the prototype's localStorage store) |
| `wt:lb:<date>` | sorted set | Daily leaderboard: member = username, score = points of first play |
| `wt:lbmeta:<date>` | hash | Per-player `{distanceKm, cluesUsed}` shown next to leaderboard scores |
| `wt:lb:alltime` | sorted set | Lifetime points per player (incremented on first plays) |
| `wt:community:<date>` | hash | `players`, `totalPoints`, `totalKm`, `found` counters for the community line |

### Standalone fallback

The game page degrades gracefully: if `/api/state` cannot be reached (for
example when the built client is served as static files), the game plays
exactly like the original prototype — streaks and passport in `localStorage`,
no leaderboard — and says so in a note under the masthead. When the server
*is* reachable, it is the source of truth and the local store is only a
mirror. Anonymous (logged-out) visitors get the local behaviour too, since
`/api/play` requires a Reddit username.

## Running it

Prerequisites: Node.js ≥ 24 and the Devvit CLI (`npm install -g devvit`),
logged in with `devvit login`.

```bash
npm install
devvit playtest <your-test-subreddit>   # a subreddit you moderate, < 200 members
```

Playtest installs a development version and re-uploads on every save. When
you are happy:

```bash
devvit upload
```

> **Do not run `devvit publish`** for the hackathon submission — the rules
> want the app uploaded but *not* submitted for publishing. The demo lives in
> a post on your small test subreddit.

### ⚠️ The app name registers on first upload

The name in `devvit.json` (and `package.json`) is **`wheretoday`**. The
first `devvit upload` from your account **registers that name to your Reddit
account** — it is yours from then on, and the app page becomes
`developers.reddit.com/apps/wheretoday`.

If the upload fails because the name is already taken by someone else:

1. Pick a variant, e.g. `wheretoday-game` or `wheretoday-daily`
   (lowercase letters, numbers and hyphens only).
2. Change `"name"` in **both** `devvit.json` and `package.json`.
3. Run `devvit upload` again.

## Editing the place bank

Edit `src/client/places.js` (the only hand-maintained copy), then:

```bash
node tools/gen-places.mjs   # regenerates src/shared/places.ts
npm run build
```

## Known trade-offs (honest notes)

- The client ships the full place bank. That is required for standalone
  play and instant rendering; a determined player could peek at it. Saved
  scores cannot be forged through the API (the server recomputes them from
  the submitted pin), but a player who looks up the answer can still pin it
  exactly. For a friendly community daily game this is accepted — the same
  trade-off most daily web games make.
- Dates are the client's local date, sanity-checked by the server (past
  dates and today/tomorrow UTC are accepted; future dates are rejected).
  Around midnight, players in different timezones may briefly be on
  different "today"s — each post is tied to the date in its title.
- One build warning is expected and harmless: `COMMONJS_VARIABLE_IN_ESM`
  for the guarded `module.exports` lines kept from the prototype (they are
  inert in the browser bundle and serve the standalone tooling).

## Verification status

Verified locally before upload: `vite build` succeeds (client + server
bundles), `tsc --noEmit` is clean, `devvit.json` validates against the
official `config-file.v1` schema, the server logic port is test-proven
identical to the prototype (bank, daily picks, modes, scoring, streak and
freeze scenarios), and the built client was played end-to-end in headless
Chromium (boot, pin, clue reveal, lock-in, result card, localStorage save —
plus the splash page). What only the first real `devvit playtest`/`upload`
can confirm: Reddit-side auth, Redis provisioning, and in-post rendering on
reddit.com and the mobile apps.

## License

BSD-3-Clause, matching the Devvit templates this project is based on.
