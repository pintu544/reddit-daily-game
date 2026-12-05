# Daily Chain — a Reddit daily game

**One word each. One chain together.**

Daily Chain is a bite-sized daily game for Reddit, built on the Reddit
Developer Platform (Devvit Web / Interactive Posts) for the Reddit
Game of the Day Hackathon.

## How to play

1. Every day at midnight UTC a new seed word and theme appear
   (e.g. seed **sunshine**, theme *things that make a morning better*).
2. Add **one word** that starts with the **last letter** of the previous
   word in the chain: sunshine → **e**lephant → **t**iger → **r**ainbow …
3. You cannot repeat a word already in today's chain, and you cannot play
   twice in a row — the chain only grows when the community passes it on.
4. Each redditor may add up to **3 words per day**. Longer words score more;
   rare letters (**J, Q, X, Z**) earn bonus points, and words of 8+ letters
   earn an extra bonus.
5. The subreddit works towards a shared **community goal of 25 words** a day.
   A daily leaderboard shows the top chain builders, and playing on
   consecutive days builds your **streak**.

## Why it works as a daily game

- **Collective joy, not solo grinding:** the chain is visibly built by the
  whole subreddit, one contribution at a time, with every word credited to
  its author (`u/username` on each chip).
- **Easy to learn:** one rule — start with the last letter.
- **Daily loop:** a fresh date-seeded word and theme every day, a 3-word
  daily allowance, streaks, and a shared 25-word goal that resets daily.
- **Replayable:** themes rotate across 31 seed words, rare-letter bonuses
  reward clever plays, and the leaderboard resets with each new chain.

## Tech

- **Devvit Web** (`@devvit/web` 0.15.x): React client (splash + game
  entrypoints), Hono server, Redis storage.
- Game state lives in Redis, scoped per subreddit and date:
  `chain:{subreddit}:{date}`, `board:{subreddit}:{date}`,
  `streak:{subreddit}:{username}`.
- Pure game logic (daily seed, move validation, scoring, streaks) lives in
  `src/shared/game.ts` with unit tests in `src/shared/game.test.ts`.
- Moderators create the daily post from the subreddit menu
  (**Create Daily Chain post**); the post title carries the date and seed word.

## Develop

Requires Node.js 24+ and a Reddit account connected at
[developers.reddit.com](https://developers.reddit.com).

```bash
npm install
npm run login     # devvit login — authorise with your Reddit account
npm run dev       # devvit playtest in your test subreddit (<200 members)
npm run test:unit # game-logic unit tests
npm run test:types
npm run deploy    # typecheck + tests + devvit upload (creates app listing)
```

The app does **not** need to be published/reviewed for the hackathon:
`devvit upload` creates the app listing at
`developers.reddit.com/apps/daily-chain-game`, then install it on a public test
subreddit (fewer than 200 members) and create the demo post from the
subreddit menu.

## Submission checklist (Game of the Day)

- [ ] App listing: https://developers.reddit.com/apps/daily-chain-game
- [ ] Demo post in a public test subreddit (<200 members)
- [ ] This README in the app root
- [ ] Text description (see `SUBMISSION.md`)
- [ ] Optional: <1 minute demo video + this public repo
