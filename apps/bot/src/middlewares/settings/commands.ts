import settings from "./composer";
import { open } from "./views";

settings.command("settings", async (ctx) => {
  const { msg, options } = await open(ctx);

  await ctx.reply(msg, options);
})
