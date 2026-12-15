import { InlineKeyboard } from "grammy";
import { Context } from "./types";

export async function open(__: Context) {
  const keyboard = new InlineKeyboard()
    .text("🔊 Alerts", "alerts:open")
    .text("⛓ Chains", "chains:open")
    .row()
    .text("📡 Trackers", "trackers:open")
    .text("🌐 Networks", "networks:open")
    .row()
    .text("⬅ Back", "start:open")
    .style("primary");

  const msg = `<b>⚙️ Settings</b> \n\n` + `Configure how your bot behaves and tailors its features to fit your workflow.`;

  const options = {
    parse_mode: "HTML" as const,
    reply_markup: keyboard,
  };

  return {
    msg,
    options
  };
}
