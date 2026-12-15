import { open } from "./views";
import chains from "./composer";
import { db } from "@/services/db";

chains.callbackQuery("chains:open", async (ctx) => {
  await ctx.answerCallbackQuery();

  const { msg, options } = await open(ctx);

  await ctx.editMessageText(msg, options);
});

chains.callbackQuery(/^chains:toggle:(\d+)$/, async (ctx) => {
  await ctx.answerCallbackQuery();

  const data = ctx.callbackQuery.data.split(":");
  const chainId = Number(data.at(-1));

  const chain = await db.chains.getById(chainId);

  await db.chains.update(chainId, {
    chain: {
      isEnabled: !chain?.isEnabled
    }
  });

  const { msg, options } = await open(ctx);

  await ctx.editMessageText(msg, options);
})
