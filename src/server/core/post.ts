import { reddit } from '@devvit/web/server';
import { modeForDate, todayStrUTC } from '../../shared/logic';

/** Creates today's WhereToday? post in the subreddit the app is installed in.
 * The post opens on the splash entrypoint and expands into the game. The game
 * date is attached as postData and also baked into the title. */
export const createPost = async (dateStr: string = todayStrUTC()) => {
  const mode = modeForDate(dateStr);
  return await reddit.submitCustomPost({
    title: `WhereToday? · ${dateStr} — ${mode.label}`,
    entry: 'default',
    postData: { gameDate: dateStr },
    textFallback: {
      text: `WhereToday? — the daily geography game. One mystery place every day: read the clues, drop your pin, and see how close you land. Today's round (${dateStr}) is "${mode.label}". Open this post on the Reddit app or new Reddit to play.`,
    },
  });
};
