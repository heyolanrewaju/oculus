import trackers from "./composer";
import { choose } from "./views";

trackers.callbackQuery("trackers:open", async (ctx) => {
  await ctx.answerCallbackQuery();

  ctx.session.trackers.step = "choose";

  const { msg, options } = await choose(ctx);

  await ctx.editMessageText(msg, options);
});
