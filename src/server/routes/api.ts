import { Hono } from 'hono';
import { reddit } from '@devvit/web/server';
import { haversineKm, placeForDate } from '../../shared/places';
import {
  FOUND_KM,
  isValidDateStr,
  modeForDate,
  recordResult,
  scoreGuess,
  todayStrUTC,
} from '../../shared/logic';
import type {
  ErrorResponse,
  LeaderboardResponse,
  PlayedInfo,
  PlayRequest,
  PlayResponse,
  StateResponse,
} from '../../shared/api';
import {
  addToCommunity,
  loadUserStore,
  readCommunity,
  readLeaderboard,
  recordOnLeaderboard,
  saveUserStore,
} from '../core/store';

export const api = new Hono();

/** Dates far in the future would let players farm streaks/leaderboards, so
 * only today (UTC), yesterday, or tomorrow (timezone edge) and the past are
 * accepted. Past dates are legitimate: each daily post stays playable. */
function dateAllowed(date: string): boolean {
  const today = todayStrUTC();
  return date <= today || date === todayStrUTC(new Date(Date.now() + 86400000));
}

async function currentUsername(): Promise<string | null> {
  try {
    return (await reddit.getCurrentUsername()) ?? null;
  } catch {
    return null;
  }
}

function toPlayedInfo(
  date: string,
  guessLat: number,
  guessLon: number,
  cluesUsed: number
): PlayedInfo {
  const place = placeForDate(date);
  const mode = modeForDate(date);
  const dist = haversineKm(guessLat, guessLon, place.lat, place.lon);
  const scored = scoreGuess(dist, cluesUsed, mode);
  return {
    placeName: place.n,
    country: place.c,
    answerLat: place.lat,
    answerLon: place.lon,
    guessLat,
    guessLon,
    distanceKm: Math.round(dist),
    points: scored.points,
    bonus: scored.bonus,
    found: dist <= FOUND_KM,
    cluesUsed,
  };
}

/* GET /api/state?date=YYYY-MM-DD — everything the game page needs on load:
 * the day's mode + clue ladder (never the answer), the caller's saved play
 * if they already locked a guess, their streak/passport, the subreddit's
 * leaderboard and community totals. */
api.get('/state', async (c) => {
  const date = c.req.query('date') ?? todayStrUTC();
  if (!isValidDateStr(date) || !dateAllowed(date)) {
    return c.json<ErrorResponse>({ status: 'error', message: 'Invalid date' }, 400);
  }
  const place = placeForDate(date);
  const mode = modeForDate(date);
  const username = await currentUsername();

  let played: PlayedInfo | null = null;
  let streak = 0;
  let best = 0;
  let lastDate: string | null = null;
  let freezeMonth: string | null = null;
  let passport = { countries: [] as string[], regions: [] as string[] };
  if (username) {
    const store = await loadUserStore(username);
    streak = store.streak;
    best = store.best;
    lastDate = store.lastDate;
    freezeMonth = store.freezeMonth;
    passport = { countries: store.countries, regions: store.regions };
    const prior = store.results[date];
    if (prior && prior.guessLat !== undefined && prior.guessLon !== undefined) {
      played = toPlayedInfo(date, prior.guessLat, prior.guessLon, prior.cluesUsed ?? 1);
    }
  }

  const [leaderboard, community] = await Promise.all([
    readLeaderboard(date, 10),
    readCommunity(date),
  ]);

  return c.json<StateResponse>({
    type: 'state',
    username: username ?? 'anonymous',
    date,
    mode: { id: mode.id, label: mode.label, blurb: mode.blurb },
    clues: [...place.k],
    played,
    streak,
    best,
    lastDate,
    freezeMonth,
    passport,
    leaderboard,
    community,
  });
});

/* POST /api/play — lock in a guess. The server recomputes distance and score
 * from the submitted coordinates; client-computed scores are never trusted.
 * Only the first play of a date counts (streak, passport, leaderboard,
 * community) — replays return the saved result with alreadyPlayed: true. */
api.post('/play', async (c) => {
  const username = await currentUsername();
  if (!username) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Log in to Reddit to save your score' },
      401
    );
  }

  let body: PlayRequest;
  try {
    body = await c.req.json<PlayRequest>();
  } catch {
    return c.json<ErrorResponse>({ status: 'error', message: 'Invalid JSON body' }, 400);
  }
  const { date, guessLat, guessLon } = body;
  const cluesUsed = Math.max(1, Math.min(3, Math.floor(body.cluesUsed) || 1));
  if (
    !isValidDateStr(date) ||
    !dateAllowed(date) ||
    typeof guessLat !== 'number' ||
    typeof guessLon !== 'number' ||
    guessLat < -90 ||
    guessLat > 90 ||
    guessLon < -180 ||
    guessLon > 180
  ) {
    return c.json<ErrorResponse>({ status: 'error', message: 'Invalid play payload' }, 400);
  }

  const store = await loadUserStore(username);
  const prior = store.results[date];
  if (prior && prior.guessLat !== undefined && prior.guessLon !== undefined) {
    const [leaderboard, community] = await Promise.all([
      readLeaderboard(date, 10),
      readCommunity(date),
    ]);
    return c.json<PlayResponse>({
      type: 'play',
      username,
      date,
      alreadyPlayed: true,
      played: toPlayedInfo(date, prior.guessLat, prior.guessLon, prior.cluesUsed ?? 1),
      notes: [],
      streak: store.streak,
      best: store.best,
      passport: { countries: store.countries, regions: store.regions },
      leaderboard,
      community,
    });
  }

  const place = placeForDate(date);
  const mode = modeForDate(date);
  const dist = haversineKm(guessLat, guessLon, place.lat, place.lon);
  const scored = scoreGuess(dist, cluesUsed, mode);
  const rec = recordResult(store, date, place, dist, scored.points, {
    guessLat,
    guessLon,
    cluesUsed,
  });
  await saveUserStore(username, store);
  if (rec.streakChanged) {
    await recordOnLeaderboard(date, username, scored.points, dist, cluesUsed);
    await addToCommunity(date, scored.points, dist, dist <= FOUND_KM);
  }

  const [leaderboard, community] = await Promise.all([
    readLeaderboard(date, 10),
    readCommunity(date),
  ]);
  return c.json<PlayResponse>({
    type: 'play',
    username,
    date,
    alreadyPlayed: false,
    played: toPlayedInfo(date, guessLat, guessLon, cluesUsed),
    notes: rec.notes,
    streak: store.streak,
    best: store.best,
    passport: { countries: store.countries, regions: store.regions },
    leaderboard,
    community,
  });
});

/* GET /api/leaderboard?date=YYYY-MM-DD — top 25 + community totals. */
api.get('/leaderboard', async (c) => {
  const date = c.req.query('date') ?? todayStrUTC();
  if (!isValidDateStr(date) || !dateAllowed(date)) {
    return c.json<ErrorResponse>({ status: 'error', message: 'Invalid date' }, 400);
  }
  const [leaderboard, community] = await Promise.all([
    readLeaderboard(date, 25),
    readCommunity(date),
  ]);
  return c.json<LeaderboardResponse>({ type: 'leaderboard', date, leaderboard, community });
});
