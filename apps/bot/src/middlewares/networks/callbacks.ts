import { open } from "./views";
import networks from "./composer";

networks.callbackQuery("networks:open", async (ctx) => {
  await ctx.answerCallbackQuery();

  const { msg, options } = await open(ctx);

  await ctx.editMessageText(msg, options);
});
