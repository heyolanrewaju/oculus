import { GrammyError } from "grammy";
import start from "./composer";
import { open } from "./views";

start.callbackQuery("start:open", async (ctx) => {
  await ctx.answerCallbackQuery();

  const { msg, options } = open();

  try {
    await ctx.editMessageText(msg, options);
  } catch (err) {
    if (err instanceof GrammyError && err.description.includes("message is not modified")) return;
    throw err;
  }
});
