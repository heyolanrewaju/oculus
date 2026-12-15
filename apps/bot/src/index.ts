import { createBot } from "@/bot";
import { watcher } from "@/services/watchers";
import { logger } from "@oculus/shared";

const bot = createBot();

bot
  .start({
    onStart: async (me) => {
      const username = me.username;

      await watcher.start(bot.api);
      logger.info({ username }, `${username} is now active`);
    },
  })
  .catch((err) => {
    console.error(err);
  });
