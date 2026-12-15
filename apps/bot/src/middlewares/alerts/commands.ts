import alerts from "./composer";
import { choose } from "./views";

alerts.command("alerts", async (ctx) => {
  ctx.session.alerts.step = "choose";
  const { msg, options } = await choose(ctx);

  await ctx.reply(msg, options);
})
