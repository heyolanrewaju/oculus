import { format, linkKeyboard } from "./views";
import type { Api } from "grammy";
import { db } from "@/services/db";
import { logger } from "@oculus/shared";
import { isEnabledTokenTracker } from "./utils";
import { coingecko } from "@/services/coingecko";
import type { NewTokenEvent, NewTokenUpdate } from "@/services/coingecko/ws";
import { isSupportedEvent, normalizeTrackerEvents, SUPPORTED_EVENTS } from "./constants";

export class Watcher {
  private api: Api | null = null;
  private stop: (() => void) | null = null;
  private subscriptionKey: string | null = null;
  private static instance: Watcher;

  static getInstance() {
    return (Watcher.instance ??= new Watcher());
  }

  async start(api: Api) {
    if (this.api) return;
    this.api = api;
    await this.sync();
  }

  async sync() {
    const trackers = (await db.trackers.get()).filter(isEnabledTokenTracker);

    const networks = [...new Set(trackers.map((tracker) => tracker.network))].sort();

    const events = new Set<NewTokenEvent>();
    for (const tracker of trackers) {
      const normalized = normalizeTrackerEvents(tracker.events);
      const trackerEvents = normalized.length > 0 ? normalized : SUPPORTED_EVENTS;
      for (const event of trackerEvents) {
        events.add(event);
      }
    }
    const eventTypes = (events.size > 0 ? [...events] : [...SUPPORTED_EVENTS]).sort();

    if (networks.length === 0) {
      this.stopSubscription();
      return;
    }

    const key = `${networks.join(",")}|${eventTypes.join(",")}`;
    if (key === this.subscriptionKey) return;

    this.stopSubscription();
    this.stop = coingecko.ws.onchain.tokens.getNewToken(
      networks,
      (update) => {
        void this.dispatch(update);
      },
      eventTypes,
    );
    this.subscriptionKey = key;
    logger.info(
      { networks, trackers: trackers.length, eventTypes },
      "tracker subscription started",
    );
  }

  private stopSubscription() {
    this.stop?.();
    this.stop = null;
    this.subscriptionKey = null;
  }

  private async dispatch(update: NewTokenUpdate) {
    const api = this.api;
    if (!api) return;

    const eventType = update.ty;
    if (!isSupportedEvent(eventType)) return;

    const trackers = (await db.trackers.getByNetwork(update.n)).filter((tracker) => {
      if (!isEnabledTokenTracker(tracker)) return false;
      const normalized = normalizeTrackerEvents(tracker.events);
      return normalized.length === 0 || normalized.includes(eventType);
    });
    if (trackers.length === 0) return;

    const html = format(update);

    for (const tracker of trackers) {
      const user = await db.users.getById(tracker.userId);
      if (!user) continue;

      try {
        await api.sendMessage(user.chatId, html, {
          parse_mode: "HTML",
          link_preview_options: { is_disabled: true },
          reply_markup: linkKeyboard(update),
        });
      } catch (err) {
        logger.error(
          { err, trackerId: tracker.id, chatId: user.chatId },
          "tracker notification failed",
        );
      }
    }
  }
}

export const watcher = Watcher.getInstance();
