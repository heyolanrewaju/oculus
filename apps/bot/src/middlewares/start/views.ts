import { InlineKeyboard } from "grammy";

export function open() {
  const keyboard = new InlineKeyboard()
    .text("⚙️ Settings", "settings:open")
    .style("primary")
    .text("💬 Help", "help:open");

  const msg =
    `<b>Oculus</b>\n\n` +
    `<i>Real-time token launch intelligence, right in Telegram.</i>\n\n` +
    `Oculus keeps watch across chains so you don't have to. Get notified the moment a new token hits a DEX or a launchpad token graduates, and tailor every chain, tracker, and alert rule to your strategy.\n\n` +
    `<b>What you can do</b>\n` +
    `• 📡 Track new token launches and DEX events in real time\n` +
    `• ⛓ Focus on the chains you actually follow\n` +
    `• 🎯 Set per-chain rules for market cap, liquidity, 24h volume, and holders\n\n` +
    `Tap <b>⚙️ Settings</b> to make it yours, or <b>💬 Help</b> for a guided tour.`;

  const options = {
    parse_mode: "HTML" as const,
    reply_markup: keyboard,
  };

  return {
    msg,
    options,
  };
}
