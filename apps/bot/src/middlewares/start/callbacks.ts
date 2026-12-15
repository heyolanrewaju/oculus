import start from "./composer";
import { open } from "./views";

start.callbackQuery("start:open", async (ctx) => {
  await ctx.answerCallbackQuery();

  const { msg, options } = await open(ctx);

  await ctx.editMessageText(msg, options);
});
