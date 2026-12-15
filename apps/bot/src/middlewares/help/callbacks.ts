import { GrammyError } from "grammy";
import help from "./composer";
import { overview, section } from "./views";
import { Context } from "./types";

async function edit(ctx: Context, page: ReturnType<typeof overview>) {
  try {
    await ctx.editMessageText(page.msg, page.options);
  } catch (err) {
    if (err instanceof GrammyError && err.description.includes("message is not modified")) return;
    throw err;
  }
}

help.callbackQuery("help:open", async (ctx) => {
  await ctx.answerCallbackQuery();
  await edit(ctx, overview());
});

help.callbackQuery(/^help:section:(\w+)$/, async (ctx) => {
  await ctx.answerCallbackQuery();
  await edit(ctx, section(ctx.match[1]));
});
