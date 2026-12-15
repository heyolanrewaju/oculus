import start from "./composer";
import { open } from "./views";

start.command("start", async (ctx) => {
  const { msg, options } = await open(ctx);

  await ctx.reply(msg, options);
});
