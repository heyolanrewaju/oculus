import { Context } from "./types";
import { db } from "@/services/db";
import { InlineKeyboard } from "grammy";
import { trackers as service } from "@/services/db/trackers";
import {
  EVENT_TITLES,
  normalizeTrackerEvents,
  SUPPORTED_EVENTS,
} from "@/services/watchers/constants";

export async function choose(ctx: Context) {
  const keyboard = new InlineKeyboard();

  const all = await db.chains.getByUserId(ctx.user.id, true);

  if (all.length === 0) {
    ctx.session.trackers.step = "empty";
  }

  all.forEach((chain, i) => {
    keyboard.text(chain.name, `trackers:network:${chain.coingeckoId}`);
    if ((i + 1) % 2 === 0) keyboard.row();
  });
  keyboard.row().text("⬅ Back", "settings:open").style("primary");

  const msg =
    `<b>📡 Trackers</b>\n\n` +
    `Pick the blockchain network you'd like to set up trackers for.\n\n` +
    `Every chain you've added is listed below as a button — tap one to manage its trackers.`;

  return {
    msg,
    options: {
      reply_markup: keyboard,
      parse_mode: "HTML" as const,
    },
  };
}

export async function list(ctx: Context) {
  const network = ctx.session.trackers.network ?? "unknown";
  const trackers = await service.getByUserAndNetwork(ctx.user.id, network);

  const keyboard = new InlineKeyboard();

  if (trackers.length > 0) {
    trackers.forEach((tracker) => {
      const dot = tracker.isEnabled ? "🟢" : "🔴";
      const label = `${dot} ${tracker.type}`;
      const normalizedEvents = normalizeTrackerEvents(tracker.events);
      const eventsLabel = normalizedEvents.length > 0 ? normalizedEvents.join(", ") : "all";

      keyboard
        .row()
        .text(label, `trackers:update:enabled:${tracker.id}`)
        .text(`Events: ${eventsLabel}`, `trackers:update:events:${tracker.id}`)
        .text("🗑", `trackers:delete:${tracker.id}`);
    });
  }

  keyboard
    .row()
    .text("➕ Add tracker", "trackers:create")
    .row()
    .text("⬅ Back", "trackers:back")
    .style("primary");

  const msg =
    `<b>📡 Trackers (${network})</b>\n\n` +
    `Manage real-time trackers for this network.\n\n` +
    `Toggle a tracker on or off, customize which events it listens to, or remove it.`;

  return {
    msg,
    options: {
      reply_markup: keyboard,
      parse_mode: "HTML" as const,
    },
  };
}

export async function create(ctx: Context) {
  const network = ctx.session.trackers.network ?? "unknown";

  const keyboard = new InlineKeyboard()
    .text("🪙 Tokens", "trackers:create:tokens")
    .row()
    .text("⬅ Back", "trackers:back")
    .style("primary");

  const msg =
    `<b>📡 Add Tracker (${network})</b>\n\n` +
    `Select the tracker type you want to add for this network.`;

  return {
    msg,
    options: {
      reply_markup: keyboard,
      parse_mode: "HTML" as const,
    },
  };
}

export async function events(ctx: Context) {
  const tracker = ctx.session.trackers.trackerId
    ? await service.getById(ctx.session.trackers.trackerId)
    : undefined;

  const selected = new Set(normalizeTrackerEvents(tracker?.events ?? []));
  const keyboard = new InlineKeyboard();

  SUPPORTED_EVENTS.forEach((event) => {
    const icon = selected.has(event) ? "✅" : "⬜";
    keyboard.row().text(`${icon} ${EVENT_TITLES[event] ?? event}`, `trackers:event:${event}`);
  });

  keyboard.row().text("⬅ Back", "trackers:back").style("primary");

  const msg =
    `<b>📡 Tracker Events (${tracker?.network ?? "unknown"})</b>\n\n` +
    `Toggle the events this tracker should listen for.`;

  return {
    msg,
    options: {
      reply_markup: keyboard,
      parse_mode: "HTML" as const,
    },
  };
}

export async function empty(__: Context) {
  const keyboard = new InlineKeyboard()
    .text("♻ Refresh", "trackers:refresh")
    .text("⬅ Back", "trackers:back")
    .style("primary");

  const msg = `<b>📡 Trackers</b>\n\nNo chains available. Click on refresh to retry.`;

  return {
    msg,
    options: {
      reply_markup: keyboard,
      parse_mode: "HTML" as const,
    },
  };
}
