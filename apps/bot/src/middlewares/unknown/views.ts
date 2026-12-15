import { InlineKeyboard } from "grammy";

export function fallback() {
  const keyboard = new InlineKeyboard().text("❓ Help", "help:open").primary();

  const msg =
    `<b>❓ Unknown command</b>\n\n` +
    `That command isn't available. Send /help to see everything the bot can do.`;

  return {
    msg,
    options: {
      parse_mode: "HTML" as const,
      reply_markup: keyboard,
    },
  };
}
