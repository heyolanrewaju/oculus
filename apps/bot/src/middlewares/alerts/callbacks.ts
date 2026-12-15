import alerts from "./composer";
import { choose } from "./views";

alerts.callbackQuery("alerts:open", async (ctx) => {
  await ctx.answerCallbackQuery();

  ctx.session.alerts.step = "choose";

  const { msg, options } = await choose(ctx);

  await ctx.editMessageText(msg, options);
})
