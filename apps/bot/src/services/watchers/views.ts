import { InlineKeyboard } from "grammy";
import { NewTokenUpdate } from "../coingecko/ws";
import { escapeHtml } from "./utils";
import { EVENT_TITLES } from "./constants";

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});
const TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function formatTime(unixSeconds: number) {
  const date = new Date(unixSeconds * 1000);
  const day = DATE_FORMAT.format(date);
  const time = TIME_FORMAT.format(date).replace(/\u202f/g, " ");
  return `${day} - ${time}`;
}

export function format(update: NewTokenUpdate) {
  const name = update.tn ?? "Unknown token";
  const symbol = update.tsy ? ` (${update.tsy})` : "";
  const lines = [
    `<b>${EVENT_TITLES[update.ty] ?? "🔔 New Token Event"}</b> \n\n`,
    `<b>🪙 Token:</b> ${escapeHtml(name)}${escapeHtml(symbol)}`,
    `<b>🌐 Network:</b> ${escapeHtml(update.n)} \n\n`,
    `<b>🕒 Time:</b> ${escapeHtml(formatTime(update.t))}`,
  ];

  return lines.join("\n");
}

export function linkKeyboard(update: NewTokenUpdate) {
  const keyboard = new InlineKeyboard();
  keyboard.copyText("📋 Copy CA", update.ta).primary();

  return keyboard;
}
