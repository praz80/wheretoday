/* WhereToday? — request/response shapes shared by server and client.
 * Mirrors the pattern of the official devvit-template-react (src/shared/api.ts).
 */

export type ModeInfo = {
  id: string;
  label: string;
  blurb: string;
};

export type PlayedInfo = {
  placeName: string;
  country: string;
  answerLat: number;
  answerLon: number;
  guessLat: number;
  guessLon: number;
  distanceKm: number;
  points: number;
  bonus: number;
  found: boolean;
  cluesUsed: number;
};

export type PassportInfo = {
  countries: string[];
  regions: string[];
};

export type LeaderboardEntry = {
  username: string;
  points: number;
  distanceKm: number | null;
  cluesUsed: number | null;
};

export type CommunityInfo = {
  players: number;
  totalPoints: number;
  foundCount: number;
  avgKm: number | null;
};

/** GET /api/state?date=YYYY-MM-DD */
export type StateResponse = {
  type: 'state';
  username: string; // 'anonymous' when not logged in
  date: string;
  mode: ModeInfo;
  clues: string[]; // the day's 3-clue ladder (never the answer's coordinates)
  played: PlayedInfo | null; // non-null when this user already locked a guess
  streak: number;
  best: number;
  lastDate: string | null;
  freezeMonth: string | null;
  passport: PassportInfo;
  leaderboard: LeaderboardEntry[];
  community: CommunityInfo;
};

/** POST /api/play */
export type PlayRequest = {
  date: string;
  guessLat: number;
  guessLon: number;
  cluesUsed: number; // 1..3
};

export type PlayResponse = {
  type: 'play';
  username: string;
  date: string;
  alreadyPlayed: boolean;
  played: PlayedInfo;
  notes: string[];
  streak: number;
  best: number;
  passport: PassportInfo;
  leaderboard: LeaderboardEntry[];
  community: CommunityInfo;
};

/** GET /api/leaderboard?date=YYYY-MM-DD */
export type LeaderboardResponse = {
  type: 'leaderboard';
  date: string;
  leaderboard: LeaderboardEntry[];
  community: CommunityInfo;
};

export type ErrorResponse = {
  status: 'error';
  message: string;
};
