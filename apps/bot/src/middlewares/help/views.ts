import { InlineKeyboard } from "grammy";
import {
  DEFAULT_TRACKER_EVENTS,
  EVENT_TITLES,
  MAX_TRACKED_CHAINS,
  SUPPORTED_EVENTS,
} from "@/services/watchers/constants";
import type { SupportedTrackerEvent } from "@/services/watchers/constants";

type HelpKey = "start" | "settings" | "chains" | "networks" | "alerts" | "trackers";

interface HelpSection {
  key: HelpKey;
  label: string;
  command: string;
  summary: string;
  body: string;
  open?: string;
  openLabel?: string;
}

const TRACKER_EVENT_DESCRIPTIONS: Record<SupportedTrackerEvent, string> = {
  dex_new: "a token gets a DEX trading pair.",
  launchpad_graduated: "a token graduates from its launchpad to a DEX.",
};

function eventLabel(event: SupportedTrackerEvent) {
  return EVENT_TITLES[event] ?? event;
}

const DEFAULT_TRACKER_LABELS = DEFAULT_TRACKER_EVENTS.map(eventLabel).join(", ");

const TRACKER_EVENT_LIST = SUPPORTED_EVENTS.map(
  (event) => `• ${eventLabel(event)} — ${TRACKER_EVENT_DESCRIPTIONS[event]}`,
).join("\n");

const SECTIONS: HelpSection[] = [
  {
    key: "start",
    label: "🚀 Start",
    command: "/start",
    summary: "Open the main menu.",
    open: "start:open",
    openLabel: "↪ Open main menu",
    body:
      `<b>🚀 Getting started</b>\n\n` +
      `<b>What it does</b>\n` +
      `Opens the main menu, where you can reach Settings and Help.\n\n` +
      `<b>How to use it</b>\n` +
      `1. Send /start.\n` +
      `2. Tap ⚙️ Settings to configure alerts, chains, trackers, and networks.\n` +
      `3. Tap 💬 Help to open this guide.\n\n` +
      `<b>Good to know</b>\n` +
      `You can send /start at any time to return to the main menu.`,
  },
  {
    key: "settings",
    label: "⚙️ Settings",
    command: "/settings",
    summary: "Open the settings hub for all features.",
    open: "settings:open",
    openLabel: "↪ Open Settings",
    body:
      `<b>⚙️ Settings</b>\n\n` +
      `<b>What it does</b>\n` +
      `The settings hub for customizing how the bot works for you.\n\n` +
      `<b>How to use it</b>\n` +
      `1. Send /settings or tap ⚙️ Settings on the main menu.\n` +
      `2. Choose a section:\n` +
      `• 🔊 Alerts — configure per-chain threshold rules.\n` +
      `• ⛓ Chains — choose which chains are active.\n` +
      `• 📡 Trackers — get notified about token events on a network.\n` +
      `• 🌐 Networks — view linked networks and copy their CoinGecko IDs.\n` +
      `3. Tap ⬅ Back to return to the main menu.\n\n` +
      `<b>Good to know</b>\n` +
      `Every section has its own command, so you can also open it directly.`,
  },
  {
    key: "chains",
    label: "⛓ Chains",
    command: "/chains",
    summary: "Choose which chains are active.",
    open: "chains:open",
    openLabel: "↪ Open Chains",
    body:
      `<b>⛓ Chains</b>\n\n` +
      `<b>What it does</b>\n` +
      `Controls which blockchain networks are active for your account.\n\n` +
      `<b>How to use it</b>\n` +
      `1. Send /chains or open Settings → ⛓ Chains.\n` +
      `2. Tap a chain's button to enable or disable it:\n` +
      `• ✅ means enabled.\n` +
      `• ⛔ means disabled.\n\n` +
      `<b>Good to know</b>\n` +
      `Disabled chains are hidden from the Alerts and Trackers chain pickers, and you can re-enable them at any time.`,
  },
  {
    key: "networks",
    label: "🌐 Networks",
    command: "/networks",
    summary: "View linked networks and copy their IDs.",
    open: "networks:open",
    openLabel: "↪ Open Networks",
    body:
      `<b>🌐 Networks</b>\n\n` +
      `<b>What it does</b>\n` +
      `Lists every network linked to your account.\n\n` +
      `<b>How to use it</b>\n` +
      `1. Send /networks or open Settings → 🌐 Networks.\n` +
      `2. Tap a network button to copy its CoinGecko network ID to your clipboard.\n\n` +
      `<b>Good to know</b>\n` +
      `Each button shows the network name and its CoinGecko ID.`,
  },
  {
    key: "alerts",
    label: "🔊 Alerts",
    command: "/alerts",
    summary: "Configure threshold rules per chain.",
    open: "alerts:open",
    openLabel: "↪ Open Alerts",
    body:
      `<b>🔊 Alerts</b>\n\n` +
      `<b>What it does</b>\n` +
      `Configures per-chain thresholds for four token metrics. Each rule can be toggled on or off and given a minimum and maximum value.\n\n` +
      `<b>How to use it</b>\n` +
      `1. Send /alerts or open Settings → 🔊 Alerts.\n` +
      `2. Pick the chain you want to configure.\n` +
      `3. Tap ➕ Add automation and choose a metric:\n` +
      `• 📊 Market Cap\n` +
      `• 🌊 Liquidity\n` +
      `• 💸 24H Volume\n` +
      `• ✅ Holders\n` +
      `4. Tap a rule's name button to switch it on or off:\n` +
      `• 🟢 means on.\n` +
      `• 🔴 means off.\n` +
      `5. Tap Min: or Max: for a rule, then reply to the bot's message with a plain number, such as 56000.\n\n` +
      `<b>Good to know</b>\n` +
      `• Thresholds are saved per chain and shown on the alert screen.\n` +
      `• If your reply is not a number, the bot asks again and does not save it.\n` +
      `• A dash (-) means no limit is set for that side.`,
  },
  {
    key: "trackers",
    label: "📡 Trackers",
    command: "/trackers",
    summary: "Get notified about token events on a network.",
    open: "trackers:open",
    openLabel: "↪ Open Trackers",
    body:
      `<b>📡 Trackers</b>\n\n` +
      `<b>What it does</b>\n` +
      `Watches a network in real time and notifies you when chosen token events happen.\n\n` +
      `<b>How to use it</b>\n` +
      `1. Send /trackers or open Settings → 📡 Trackers.\n` +
      `2. Pick the network you want to watch.\n` +
      `3. Tap ➕ Add tracker, then 🪙 Tokens. A new tracker starts enabled with ${DEFAULT_TRACKER_LABELS} selected.\n` +
      `4. Tap the tracker button to switch it on or off:\n` +
      `• 🟢 means on.\n` +
      `• 🔴 means off.\n` +
      `5. Tap Events: ... to choose which events the tracker listens for:\n` +
      `${TRACKER_EVENT_LIST}\n` +
      `6. Tap 🗑 to delete a tracker.\n\n` +
      `<b>Good to know</b>\n` +
      `• You can track up to ${MAX_TRACKED_CHAINS} networks at a time.\n` +
      `• If you turn every event off, the tracker listens to all supported events.\n` +
      `• Notifications show the event, token name and symbol, network, contract address, and time, with a 📋 Copy CA button.`,
  },
];

export function overview() {
  const keyboard = new InlineKeyboard();

  SECTIONS.forEach((section, index) => {
    keyboard.text(section.label, `help:section:${section.key}`);
    if ((index + 1) % 2 === 0) keyboard.row();
  });

  if (SECTIONS.length % 2 !== 0) keyboard.row();

  keyboard.text("⬅ Main menu", "start:open");

  const msg =
    `<b>💬 Help</b>\n\n` +
    `Everything the bot can do, explained step by step. Send /help at any time to reopen this guide.\n\n` +
    `<b>/help</b> — Show this guide from anywhere.\n` +
    SECTIONS.map((section) => `<b>${section.command}</b> — ${section.summary}`).join("\n") +
    `\n\nTap a topic below for detailed instructions. Feature topics also have a button to open that screen directly.`;

  return {
    msg,
    options: {
      parse_mode: "HTML" as const,
      reply_markup: keyboard,
    },
  };
}

export function section(key?: string) {
  const item = SECTIONS.find((section) => section.key === key);

  if (!item) return overview();

  const keyboard = new InlineKeyboard();

  if (item.open) {
    keyboard
      .text(item.openLabel ?? "↪ Open", item.open)
      .style("primary")
      .row();
  }

  keyboard.text("⬅ All topics", "help:open");

  return {
    msg: item.body,
    options: {
      parse_mode: "HTML" as const,
      reply_markup: keyboard,
    },
  };
}
