import help from "./composer";
import { overview } from "./views";

help.command("help", async (ctx) => {
  const { msg, options } = overview();

  await ctx.reply(msg, options);
});
