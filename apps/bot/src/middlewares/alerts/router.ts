import { Context } from "./types";
import { alerts } from "./composer";
import { create, choose, empty, list } from "./views";
import { Router } from "@grammyjs/router";
import { db } from "@/services/db";

const router = new Router<Context>((ctx) => ctx.session.alerts.step);

router.route("choose", async (ctx, next) => {
  const data = ctx.callbackQuery?.data?.split(":");
  const action = data?.at(1);

  switch (action) {
    case "chain": {
      await ctx.answerCallbackQuery();
      const chainId = Number(data?.at(-1));

      ctx.session.alerts.chainId = chainId;
      ctx.session.alerts.step = "list";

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
      ctx.session.alerts.step = "choose";
      const { msg, options } = await choose(ctx);
      return ctx.editMessageText(msg, options);
    }

    case "create": {
      await ctx.answerCallbackQuery();
      ctx.session.alerts.step = "create";

      const { msg, options } = await create(ctx);

      await ctx.editMessageText(msg, options);
    }

    case "update": {
      await ctx.answerCallbackQuery();

      const field = data?.at(2);
      const alertId = Number(data?.at(-1));

      if (!alertId) return;
      ctx.session.alerts.alertId = alertId;

      const alert = await db.alerts.getById(alertId);
      if (!alert) return;

      if (field === "minimum" || field === "maximum") {
        ctx.session.alerts.step = "update";
        ctx.session.alerts.field = field
        ctx.session.alerts.listMessageId = ctx.callbackQuery?.message?.message_id;

        const prompt = await ctx.reply(`Enter ${field} value:`, {
          reply_markup: {
            force_reply: true
          }
        });

        ctx.session.alerts.promptId = prompt.message_id;
      } else {
        await db.alerts.update(alertId, {
          alert: {
            isEnabled: !alert.isEnabled
          }
        });
        const { msg, options } = await list(ctx);
        await ctx.editMessageText(msg, options);
      }
    }
  }

  await next()
})

router.route("create", async (ctx, next) => {
  const data = ctx.callbackQuery?.data?.split(":");
  const action = data?.at(1)

  switch (action) {
    case "back": {
      await ctx.answerCallbackQuery();
      ctx.session.alerts.step = "list";
      const { msg, options } = await list(ctx);
      return ctx.editMessageText(msg, options);
    }
    case "create": {
      await ctx.answerCallbackQuery();

      const name = data?.at(-1);

      if (!name) return;

      await db.alerts.create({
        alert: {
          name: name,
          isEnabled: true,
          userId: ctx.user.id,
          chainId: ctx.session.alerts.chainId!,
        }
      })

      ctx.session.alerts.step = "list";
      const { msg, options } = await list(ctx);
      return ctx.editMessageText(msg, options);
    }
  }

  return next();
})

router.route("update", async (ctx, next) => {
  const chatId = ctx.chat!.id;
  const text = ctx.message?.text;
  const promptId = ctx.session.alerts.promptId;
  const messageId = ctx.message?.message_id;

  if (!text || !promptId || !messageId) return;

  const value = Number(text);
  if (Number.isNaN(value)) {
    await ctx.api.deleteMessage(chatId, promptId).catch(() => { });
    await ctx.api.deleteMessage(chatId, messageId).catch(() => { });

    const prompt = await ctx.reply(
      `"${text}" is not a valid number. Enter a value like 56000`,
      {
        reply_markup: {
          force_reply: true
        }
      },
    );

    ctx.session.alerts.promptId = prompt.message_id;
    return;
  }

  const alertId = ctx.session.alerts.alertId;
  const field = ctx.session.alerts.field;

  if (!alertId || !field) {
    ctx.session.alerts.step = "list";
    return;
  }

  await db.alerts.update(alertId, {
    alert: {
      [field]: value
    }
  });

  await ctx.api.deleteMessage(chatId, promptId);
  await ctx.api.deleteMessage(chatId, messageId);

  const listMessageId = ctx.session.alerts.listMessageId!;

  ctx.session.alerts.step = "list";
  ctx.session.alerts.alertId = undefined;
  ctx.session.alerts.promptId = undefined;
  ctx.session.alerts.listMessageId = undefined;

  const { msg, options } = await list(ctx);
  await ctx.api.editMessageText(chatId, listMessageId, msg, options);

  return next();
})

router.route("empty", async (ctx, next) => {
  if (ctx.callbackQuery?.data !== "alerts:refresh") return next();

  await ctx.answerCallbackQuery();
  ctx.session.alerts.step = "choose";
  const { msg, options } = await empty(ctx);

  await ctx.editMessageText(msg, options);
})

alerts.use(router);
