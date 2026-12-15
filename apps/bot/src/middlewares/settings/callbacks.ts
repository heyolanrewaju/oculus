import { open } from "./views";
import settings from "./composer";

settings.callbackQuery("settings:open", async (ctx) => {
  await ctx.answerCallbackQuery();

  const { msg, options } = await open(ctx);

  await ctx.editMessageText(msg, options);
});

