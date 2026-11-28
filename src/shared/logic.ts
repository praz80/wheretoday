/* WhereToday? — pure game logic, server-side TypeScript port.
 *
 * This is a line-for-line port of the pure helpers in the browser prototype
 * (src/client/game.js): same constants, same weekday mode rotation, same
 * scoring curve, same streak/freeze/passport rules. The server is the
 * authority for everything it stores in Redis; the client keeps its own copy
 * of the same logic so the game still plays standalone (localStorage) when
 * the Devvit server cannot be reached.
 */
import type { Place } from './places';

export const MAX_POINTS = 5000;
export const FOUND_KM = 500; // within this distance = "found" (passport stamp)
export const COUNTRY_BONUS_KM = 750; // country mode: land within this of the city…
export const COUNTRY_BONUS_PTS = 750; // …to earn the country bonus

export type GameMode = {
  id: 'pin' | 'country' | 'landmark' | 'hard';
  label: string;
  dow: number;
  blurb: string;
  scaleKm: number;
  clueMult: number[];
};

/* Round type by weekday of the game date (UTC, so it is the same worldwide).
 * 0 Sun … 6 Sat. */
export function modeForDate(dateStr: string): GameMode {
  const [y, m, d] = dateStr.split('-').map(Number) as [number, number, number];
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  switch (dow) {
    case 1:
    case 3:
    case 5:
      return {
        id: 'pin',
        label: 'Pin the City',
        dow,
        blurb: 'Classic round: drop your pin as close as you can.',
        scaleKm: 1500,
        clueMult: [1, 0.85, 0.65],
      };
    case 2:
    case 4:
      return {
        id: 'country',
        label: 'Country Bonus',
        dow,
        blurb:
          'Land within ' +
          COUNTRY_BONUS_KM +
          ' km of the city to pocket a +' +
          COUNTRY_BONUS_PTS +
          ' country bonus.',
        scaleKm: 1500,
        clueMult: [1, 0.85, 0.65],
      };
    case 6:
      return {
        id: 'landmark',
        label: 'Landmark Saturday',
        dow,
        blurb: 'The clues do the talking — clue 2 is free today, but scoring is stricter.',
        scaleKm: 1200,
        clueMult: [1, 1, 0.7],
      };
    default:
      return {
        id: 'hard',
        label: 'Hard Sunday',
        dow,
        blurb: 'Sunday rules: tight scoring and pricey clues. Good luck, cartographer.',
        scaleKm: 1000,
        clueMult: [1, 0.8, 0.5],
      };
  }
}

export function scoreGuess(
  distanceKm: number,
  cluesRevealed: number,
  mode: GameMode
): { points: number; bonus: number } {
  const base = MAX_POINTS * Math.exp(-distanceKm / mode.scaleKm);
  const mult = mode.clueMult[Math.min(cluesRevealed, 3) - 1] ?? 1;
  let pts = Math.round(base * mult);
  let bonus = 0;
  if (mode.id === 'country' && distanceKm <= COUNTRY_BONUS_KM) {
    bonus = COUNTRY_BONUS_PTS;
    pts += bonus;
  }
  return { points: pts, bonus };
}

/** Today's date in UTC, YYYY-MM-DD. The server's canonical "today". */
export function todayStrUTC(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number) as [number, number, number];
  const t = new Date(Date.UTC(y, m - 1, d) + delta * 86400000);
  return t.toISOString().slice(0, 10);
}

export function dayGap(fromStr: string, toStr: string): number {
  const a = Date.parse(fromStr + 'T00:00:00Z');
  const b = Date.parse(toStr + 'T00:00:00Z');
  return Math.round((b - a) / 86400000);
}

/** Strict YYYY-MM-DD validation (real calendar dates only). */
export function isValidDateStr(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(s + 'T00:00:00Z');
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}

/* ---------------- per-user store (same shape as the client's) ------------ */

export type DayResult = {
  place: string;
  distanceKm: number;
  points: number;
  found: boolean;
  guessLat?: number;
  guessLon?: number;
  cluesUsed?: number;
};

export type UserStore = {
  lastDate: string | null;
  streak: number;
  best: number;
  freezeMonth: string | null;
  results: Record<string, DayResult>;
  countries: string[];
  regions: string[];
};

export function emptyStore(): UserStore {
  return {
    lastDate: null,
    streak: 0,
    best: 0,
    freezeMonth: null,
    results: {},
    countries: [],
    regions: [],
  };
}

/* Apply a finished game to streak + passport. Returns notes about what
 * changed. Identical rules to the client prototype's recordResult(). */
export function recordResult(
  store: UserStore,
  dateStr: string,
  place: Place,
  distanceKm: number,
  points: number,
  extra: { guessLat: number; guessLon: number; cluesUsed: number }
): { notes: string[]; streakChanged: boolean } {
  const notes: string[] = [];
  const found = distanceKm <= FOUND_KM;
  if (found) {
    if (!store.countries.includes(place.c)) {
      store.countries.push(place.c);
      notes.push('Passport stamp: ' + place.c);
    }
    if (!store.regions.includes(place.r)) {
      store.regions.push(place.r);
      notes.push('New region: ' + place.r);
    }
  }
  if (store.lastDate === dateStr) return { notes, streakChanged: false }; // replay of same day
  if (!store.lastDate) {
    store.streak = 1;
  } else {
    const gap = dayGap(store.lastDate, dateStr);
    if (gap === 1) {
      store.streak += 1;
    } else if (gap === 2) {
      const missed = addDays(dateStr, -1);
      const missedMonth = missed.slice(0, 7);
      if (store.freezeMonth !== missedMonth) {
        store.freezeMonth = missedMonth;
        store.streak += 1;
        notes.push('Streak freeze auto-applied for ' + missed + ' (1 per month)');
      } else {
        store.streak = 1;
        notes.push('Streak restarted — freeze already used this month');
      }
    } else {
      store.streak = 1;
      notes.push('Streak restarted');
    }
  }
  store.lastDate = dateStr;
  store.best = Math.max(store.best, store.streak);
  store.results[dateStr] = {
    place: place.n,
    distanceKm: Math.round(distanceKm),
    points,
    found,
    guessLat: extra.guessLat,
    guessLon: extra.guessLon,
    cluesUsed: extra.cluesUsed,
  };
  return { notes, streakChanged: true };
}
