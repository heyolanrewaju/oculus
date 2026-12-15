import trackers from "./composer";
import { choose } from "./views";

trackers.command("trackers", async (ctx) => {
  ctx.session.trackers.step = "choose";
  const { msg, options } = await choose(ctx);

  await ctx.reply(msg, options);
});
