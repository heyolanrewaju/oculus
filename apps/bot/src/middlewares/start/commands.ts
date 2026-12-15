import start from "./composer";
import { open } from "./views";

start.command("start", async (ctx) => {
  const { msg, options } = open();

  await ctx.reply(msg, options);
});
