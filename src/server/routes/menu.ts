import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context, reddit } from '@devvit/web/server';
import { dailySeed } from '../../shared/game';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const seed = dailySeed();
    const post = await reddit.submitCustomPost({
      title: `Daily Chain — ${seed.date}: start from “${seed.startWord}”`,
      textFallback: { text: `Daily Chain: add a word starting with the last letter of the previous word. Today starts from ${seed.startWord}.` },
    });
    return c.json<UiResponse>(
      { navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}` }, 200);
  } catch (error) {
    console.error('post create failed', error);
    return c.json<UiResponse>({ showToast: 'Failed to create Daily Chain post' }, 400);
  }
});
