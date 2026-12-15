import chains from "./composer";
import { open } from "./views";

chains.command("chains", async (ctx) => {
  const { msg, options } = await open(ctx);

  await ctx.reply(msg, options)
});
