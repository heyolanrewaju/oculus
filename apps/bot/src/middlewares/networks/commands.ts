import networks from "./composer";
import { open } from "./views";

networks.command("networks", async (ctx) => {
  const { msg, options } = await open(ctx);

  await ctx.reply(msg, options);
});
