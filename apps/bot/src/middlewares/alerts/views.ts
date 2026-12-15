import { Context } from "./types";
import { db } from "@/services/db";
import { InlineKeyboard } from "grammy";
import { alerts as service } from "@/services/db/alerts";
import { Integer } from "@/utils/integer";

export async function choose(ctx: Context) {
  const keyboard = new InlineKeyboard();

  const all = await db.chains.getByUserId(ctx.user.id, true);

  if (all.length === 0) {
    ctx.session.alerts.step = "empty"
  };

  all.forEach((chain, i) => {
    keyboard.text(chain.name, `alerts:chain:${chain.id}`);
    if ((i + 1) % 2 === 0) keyboard.row();
  });
  keyboard.row().text("⬅ Back", "settings:open").style("primary");

  const msg =
    `<b>🔊 Alerts</b>\n\n` +
    `Pick the blockchain network you'd like to set up alerts for. \n\n` +
    `Every chain you've added is listed below as a button — just tap one to open its dedicated alert configuration.`;

  return {
    msg,
    options: {
      reply_markup: keyboard,
      parse_mode: "HTML" as const,
    }
  }
}

export async function list(ctx: Context) {
  const chain = await db.chains.getById(ctx.session.alerts.chainId!);
  const alerts = await service.getByUserAndChainId(ctx.user.id, ctx.session.alerts.chainId!)

  const keyboard = new InlineKeyboard()

  if (list.length > 0) {
    alerts.forEach((alert) => {
      const dot = alert.isEnabled ? "🟢" : "🔴";
      const name = `${dot} ${alert.name}`;
      const minimum = alert.minimum ? Integer.of(alert.minimum).toCompact("en-US") : "-";
      const maximum = alert.maximum ? Integer.of(alert.maximum).toCompact("en-US") : "-";

      keyboard.row()
        .text(name, `alerts:update:enabled:${alert.id}`)
        .text(`Min: ${minimum}`, `alerts:update:minimum:${alert.id}`)
        .text(`Max: ${maximum}`, `alerts:update:maximum:${alert.id}`)
    })
  }

  keyboard
    .append()
    .row()
    .text("➕ Add automation", `alerts:create`)
    .row()
    .text("⬅ Back", "alerts:back")
    .style("primary")

  const msg =
    `<b>🔊 Alerts Automation (${chain?.name ?? "unknown"})</b>\n\n` +
    `⚠️ Warning: This will automatically apply to all future tokens.\n\n` +
    `Set default alert thresholds for market cap, liquidity, volume, and holders. \n\n` +
    `Each alert can be toggled on or off and configured with a minimum and maximum value — the bot will notify you when a token crosses those thresholds.`;

  return {
    msg,
    options: {
      reply_markup: keyboard,
      parse_mode: "HTML" as const,
    }
  }
}

export async function create(ctx: Context) {
  const chain = await db.chains.getById(ctx.session.alerts.chainId!);

  const keyboard = new InlineKeyboard()
    .text("📊 Market Cap", "alerts:create:MC")
    .text("🌊 Liquidity", "alerts:create:Liquidity")
    .row()
    .text("💸 24H Volume", "alerts:create:Volume")
    .text("✅ Holders", "alerts:create:Holders")
    .row()
    .text("⬅ Back", `alerts:back`)
    .style("primary");

  const msg =
    `<b>🔊 Add Automation (${chain?.name ?? "unknown"})</b>\n\n` +
    `Configure your bot preferences including market cap, liquidity, volume, and holders.`;

  return {
    msg,
    options: {
      reply_markup: keyboard,
      parse_mode: "HTML" as const,
    }
  }
}


export async function empty(__: Context) {
  const keyboard = new InlineKeyboard()
    .text("♻ Refresh", "alerts:refresh")
    .text("⬅ Back", "alerts:back")
    .style("primary");

  const msg = `<b>🔊 Alerts</b>\n\nNo chains available. Click on refresh to retry.`;

  return {
    msg,
    options: {
      reply_markup: keyboard,
      parse_mode: "HTML" as const,
    }
  }
}
