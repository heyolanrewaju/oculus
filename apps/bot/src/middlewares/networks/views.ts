import { InlineKeyboard } from "grammy";
import { Context } from "./types";
import { db } from "@/services/db";

export async function open(ctx: Context) {
  const keyboard = new InlineKeyboard();

  const chains = await db.chains.getByUserId(ctx.user.id);

  chains.forEach((chain, idx) => {
    keyboard.copyText(
      `${chain.name} — ${chain.coingeckoId}`,
      chain.coingeckoId
    );
    if ((idx + 1) % 2 === 0) keyboard.row();
  });

  keyboard
    .row()
    .text("⬅ Back", "settings:open")
    .style("primary");

  const msg =
    `<b>🌐 Networks</b>\n\n` +
    `Every network linked to your account is listed below. \n\n` +
    `Tap a network to copy its network id to your clipboard.`;

  const options = {
    parse_mode: "HTML" as const,
    reply_markup: keyboard,
  };

  return {
    msg,
    options
  };
}
