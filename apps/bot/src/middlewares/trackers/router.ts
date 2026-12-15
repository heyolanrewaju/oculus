import { Context } from "./types";
import { trackers } from "./composer";
import { choose, create, empty, events, list } from "./views";
import { Router } from "@grammyjs/router";
import { db } from "@/services/db";
import { watcher } from "@/services/watchers";
import {
  DEFAULT_TRACKER_EVENTS,
  isSupportedEvent,
  MAX_TRACKED_CHAINS,
  normalizeTrackerEvents,
} from "@/services/watchers/constants";

const router = new Router<Context>((ctx) => ctx.session.trackers.step);

router.route("choose", async (ctx, next) => {
  const data = ctx.callbackQuery?.data?.split(":");
  const action = data?.at(1);

  switch (action) {
    case "network": {
      await ctx.answerCallbackQuery();
      const network = data?.at(-1);
      if (!network) return;

      ctx.session.trackers.network = network;
      ctx.session.trackers.step = "list";

      const { msg, options } = await list(ctx);
      return await ctx.editMessageText(msg, options);
    }
  }

  return next();
});

router.route("list", async (ctx, next) => {
  const data = ctx.callbackQuery?.data?.split(":");
  const action = data?.at(1);

  switch (action) {
    case "back": {
      await ctx.answerCallbackQuery();
      ctx.session.trackers.step = "choose";
      const { msg, options } = await choose(ctx);
      return ctx.editMessageText(msg, options);
    }

    case "create": {
      await ctx.answerCallbackQuery();
      ctx.session.trackers.step = "create";

      const { msg, options } = await create(ctx);
      return await ctx.editMessageText(msg, options);
    }

    case "update": {
      await ctx.answerCallbackQuery();

      const field = data?.at(2);
      const trackerId = Number(data?.at(-1));

      if (!trackerId) return;
      ctx.session.trackers.trackerId = trackerId;

      const tracker = await db.trackers.getById(trackerId);
      if (!tracker) return;

      if (field === "events") {
        ctx.session.trackers.step = "update";
        const { msg, options } = await events(ctx);
        return await ctx.editMessageText(msg, options);
      }

      await db.trackers.update(trackerId, {
        tracker: {
          isEnabled: !tracker.isEnabled,
        },
      });
      await watcher.sync();
      const { msg, options } = await list(ctx);
      return await ctx.editMessageText(msg, options);
    }

    case "delete": {
      await ctx.answerCallbackQuery();

      const trackerId = Number(data?.at(-1));
      if (!trackerId) return;

      const tracker = await db.trackers.getById(trackerId);
      if (!tracker) return;

      await db.trackers.delete(trackerId);
      await watcher.sync();
      const { msg, options } = await list(ctx);
      return await ctx.editMessageText(msg, options);
    }
  }

  return next();
});

router.route("create", async (ctx, next) => {
  const data = ctx.callbackQuery?.data?.split(":");
  const action = data?.at(1);

  switch (action) {
    case "back": {
      await ctx.answerCallbackQuery();
      ctx.session.trackers.step = "list";
      const { msg, options } = await list(ctx);
      return ctx.editMessageText(msg, options);
    }

    case "create": {
      const type = data?.at(-1);
      const network = ctx.session.trackers.network;

      if (!type || !network) return;

      const existing = await db.trackers.getByUserId(ctx.user.id);
      const trackedNetworks = new Set(existing.map((tracker) => tracker.network));
      if (!trackedNetworks.has(network) && trackedNetworks.size >= MAX_TRACKED_CHAINS) {
        await ctx.answerCallbackQuery({
          text: `You can only track up to ${MAX_TRACKED_CHAINS} chains.`,
          show_alert: true,
        });
        return;
      }

      await ctx.answerCallbackQuery();
      await db.trackers.create({
        tracker: {
          type,
          network,
          events: [...DEFAULT_TRACKER_EVENTS],
          isEnabled: true,
          userId: ctx.user.id,
        },
      });
      await watcher.sync();

      ctx.session.trackers.step = "list";
      const { msg, options } = await list(ctx);
      return ctx.editMessageText(msg, options);
    }
  }

  return next();
});

router.route("update", async (ctx, next) => {
  const data = ctx.callbackQuery?.data?.split(":");
  const action = data?.at(1);

  switch (action) {
    case "back": {
      await ctx.answerCallbackQuery();
      ctx.session.trackers.step = "list";
      ctx.session.trackers.trackerId = undefined;

      const { msg, options } = await list(ctx);
      return ctx.editMessageText(msg, options);
    }

    case "event": {
      await ctx.answerCallbackQuery();

      const event = data?.at(-1);
      const trackerId = ctx.session.trackers.trackerId;
      if (!event || !trackerId) return;

      const tracker = await db.trackers.getById(trackerId);
      if (!tracker) return;

      if (!isSupportedEvent(event)) return;

      const current = new Set(normalizeTrackerEvents(tracker.events));
      if (current.has(event)) {
        current.delete(event);
      } else {
        current.add(event);
      }

      await db.trackers.update(trackerId, {
        tracker: {
          events: Array.from(current),
        },
      });
      await watcher.sync();

      const { msg, options } = await events(ctx);
      return ctx.editMessageText(msg, options);
    }
  }

  return next();
});

router.route("empty", async (ctx, next) => {
  if (ctx.callbackQuery?.data !== "trackers:refresh") return next();

  await ctx.answerCallbackQuery();
  ctx.session.trackers.step = "choose";
  const { msg, options } = await empty(ctx);

  await ctx.editMessageText(msg, options);
});

trackers.use(router);
