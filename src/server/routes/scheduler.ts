import { Hono } from 'hono';
import type { TriggerResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createPost } from '../core/post';
import { todayStrUTC } from '../../shared/logic';

export const scheduler = new Hono();

/* Daily cron task (see "scheduler" in devvit.json): create the new day's
 * WhereToday? post shortly after midnight UTC. Defensive by design — a
 * failure is logged and reported, never thrown, and the moderator menu item
 * remains as a manual fallback. */
scheduler.post('/daily-post', async (c) => {
  const date = todayStrUTC();
  try {
    const post = await createPost(date);
    return c.json<TriggerResponse>(
      {
        status: 'success',
        message: `Daily post for ${date} created in subreddit ${context.subredditName} with id ${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating daily post for ${date}: ${error}`);
    return c.json<TriggerResponse>(
      {
        status: 'error',
        message: `Failed to create daily post for ${date}`,
      },
      500
    );
  }
});
