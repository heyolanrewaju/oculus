import { Context } from "./types";
import { InlineKeyboard } from "grammy";

export async function open(__: Context) {
  const keyboard = new InlineKeyboard()
    .text("⚙️ Settings", "settings:open")
    .style("primary")
    .text("💬 Help", "help:open")
    .row()
    .text("💻 Github", "socials:github")
    .style("primary")
    .text("↗ Launchpad", "socials:launchpad");

  const msg =
    `<b>VigilBot V0.1</b> \n` +
    `Real-time token launch alerts across chains \n\n` +
    `<a href="https://x.com/heyolanrewaju"><em>Creator</em></a>`;

  const options = {
    parse_mode: "HTML" as const,
    reply_markup: keyboard,
  };

  return {
    msg,
    options
  }
}
