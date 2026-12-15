import { InlineKeyboard } from "grammy";
import { Context } from "./types";
import { db } from "@/services/db";

export async function open(ctx: Context) {
  const keyboard = new InlineKeyboard();

  const chains = await db.chains.getByUserId(ctx.user.id);

  chains.forEach((chain, idx) => {
    const icon = chain.isEnabled ? "✅" : "⛔";

    keyboard
      .text(
        `${chain.name} ${icon}`,
        `chains:toggle:${chain.id}`
      );
    if ((idx + 1) % 2 === 0) keyboard.row();
  });

  keyboard
    .row()
    .text("⬅ Back", "settings:open")
    .style("primary");

  const msg =
    ` <b>Chains</b> \n\n` +
    `Enable or disable chains. Disabled chains are hidden from the main menu, alerts, and all other screen. \n\n` +
    `You can still view tokens informations from a hidden chain by pasting the contract address directly.`

  const options = {
    parse_mode: "HTML" as const,
    reply_markup: keyboard,
  };

  return {
    msg,
    options
  };
};
