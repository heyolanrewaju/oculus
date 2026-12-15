import PQueue from 'p-queue';

// Telegram allows ~30 messages per second. We play it safe.
export const queue = new PQueue({
  /* */
  concurrency: 1,
  /* */
  interval: 1000,
  /* */
  intervalCap: 20
});
