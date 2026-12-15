import unknown from "./composer";
import { fallback } from "./views";

const COMMAND = /^\/\S+/;

unknown.on("message:text", async (ctx, next) => {
  if (!COMMAND.test(ctx.message.text)) return next();

  const { msg, options } = fallback();

  await ctx.reply(msg, options);
});
