import { Bot, Composer, session } from "grammy";
import { env } from "@oculus/shared";
import { BotContext, RootSession } from "@/context";

// --- middlewares ---
import { start } from "@/middlewares/start";
import { help } from "@/middlewares/help";
import { alerts } from "@/middlewares/alerts";
import { chains } from "@/middlewares/chains";
import { settings } from "@/middlewares/settings";
import { trackers } from "@/middlewares/trackers";
import { networks } from "@/middlewares/networks";
import { unknown } from "@/middlewares/unknown";

import { db } from "@/services/db";

export function createBot() {
  const bot = new Bot<BotContext>(env.TELEGRAM_BOT_TOKEN);

  bot.use(async (ctx, next) => {
    await db.seed(ctx);
    await next();
  });

  bot.use(
    session<RootSession, BotContext>({
      type: "multi",
      alerts: {
        initial: () => ({ step: "idle" }),
      },
      trackers: {
        initial: () => ({ step: "idle" }),
      },
    }),
  );

  bot.use(async (ctx, next) => {
    await next();

    if (ctx.message?.text?.startsWith("/")) {
      await ctx.deleteMessage().catch(() => {});
    }
  });

  /* --- composers --- */
  bot.use(start);
  bot.use(help);
  bot.use(chains);
  bot.use(settings);
  bot.use(networks);
  bot.use(alerts as unknown as Composer<BotContext>);
  bot.use(trackers as unknown as Composer<BotContext>);
  bot.use(unknown);

  return bot;
}
