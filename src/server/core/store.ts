/* WhereToday? — Redis data layer.
 *
 * Redis on Devvit is siloed per app installation (per subreddit), so every
 * key below describes one community's game: its players' streaks, its daily
 * leaderboard, its community totals. There is no cross-subreddit data.
 *
 * Key design (stable collection keys, per the Devvit Redis guidance):
 *   wt:user:<username>     HASH  field "store" -> JSON UserStore
 *   wt:lb:<date>           ZSET  member = username, score = points (first play)
 *   wt:lbmeta:<date>       HASH  field username -> JSON { d: km, c: clues }
 *   wt:lb:alltime          ZSET  member = username, score = lifetime points
 *   wt:community:<date>    HASH  players / totalPoints / totalKm / found
 */
import { redis } from '@devvit/web/server';
import { emptyStore, type UserStore } from '../../shared/logic';
import type { CommunityInfo, LeaderboardEntry } from '../../shared/api';

const userKey = (username: string) => `wt:user:${username}`;
const lbKey = (date: string) => `wt:lb:${date}`;
const lbMetaKey = (date: string) => `wt:lbmeta:${date}`;
const communityKey = (date: string) => `wt:community:${date}`;
const ALLTIME_KEY = 'wt:lb:alltime';

export async function loadUserStore(username: string): Promise<UserStore> {
  const raw = await redis.hGet(userKey(username), 'store');
  if (!raw) return emptyStore();
  try {
    const parsed = JSON.parse(raw) as Partial<UserStore>;
    // Merge over defaults so older/partial records can never crash the game.
    return { ...emptyStore(), ...parsed };
  } catch {
    return emptyStore();
  }
}

export async function saveUserStore(username: string, store: UserStore): Promise<void> {
  await redis.hSet(userKey(username), { store: JSON.stringify(store) });
}

export async function recordOnLeaderboard(
  date: string,
  username: string,
  points: number,
  distanceKm: number,
  cluesUsed: number
): Promise<void> {
  await redis.zAdd(lbKey(date), { member: username, score: points });
  await redis.hSet(lbMetaKey(date), {
    [username]: JSON.stringify({ d: Math.round(distanceKm), c: cluesUsed }),
  });
  await redis.zIncrBy(ALLTIME_KEY, username, points);
}

export async function addToCommunity(
  date: string,
  points: number,
  distanceKm: number,
  found: boolean
): Promise<void> {
  const key = communityKey(date);
  await redis.hIncrBy(key, 'players', 1);
  await redis.hIncrBy(key, 'totalPoints', points);
  await redis.hIncrBy(key, 'totalKm', Math.round(distanceKm));
  if (found) await redis.hIncrBy(key, 'found', 1);
}

export async function readLeaderboard(date: string, limit = 10): Promise<LeaderboardEntry[]> {
  const rows = await redis.zRange(lbKey(date), 0, limit - 1, {
    reverse: true,
    by: 'rank',
  });
  if (!rows.length) return [];
  const metas = await redis.hMGet(
    lbMetaKey(date),
    rows.map((r) => r.member)
  );
  return rows.map((r, i) => {
    let distanceKm: number | null = null;
    let cluesUsed: number | null = null;
    const raw = metas[i];
    if (raw) {
      try {
        const m = JSON.parse(raw) as { d?: number; c?: number };
        distanceKm = typeof m.d === 'number' ? m.d : null;
        cluesUsed = typeof m.c === 'number' ? m.c : null;
      } catch {
        /* leave nulls */
      }
    }
    return { username: r.member, points: r.score, distanceKm, cluesUsed };
  });
}

export async function readCommunity(date: string): Promise<CommunityInfo> {
  const all = await redis.hGetAll(communityKey(date));
  const players = parseInt(all?.players ?? '0', 10) || 0;
  const totalPoints = parseInt(all?.totalPoints ?? '0', 10) || 0;
  const totalKm = parseInt(all?.totalKm ?? '0', 10) || 0;
  const foundCount = parseInt(all?.found ?? '0', 10) || 0;
  return {
    players,
    totalPoints,
    foundCount,
    avgKm: players > 0 ? Math.round(totalKm / players) : null,
  };
}
