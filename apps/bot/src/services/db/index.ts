import { Users } from "./users";
import { Alerts } from "./alerts";
import { Chains } from "./chains";
import { Trackers } from "./trackers";
import { BotContext } from "@/context";
import { chains } from "@oculus/shared";

export class DB {
  private static instance: DB;
  readonly users: Users;
  readonly chains: Chains;
  readonly alerts: Alerts;
  readonly trackers: Trackers;

  constructor() {
    this.users = new Users();
    this.alerts = new Alerts();
    this.chains = new Chains();
    this.trackers = new Trackers();
  }

  static getInstance() {
    return DB.instance ??= new DB();
  }

  async seed(ctx: BotContext) {
    if (!ctx.chat) return;

    const user = await db.users.create({ user: { chatId: ctx.chat.id } });

    ctx.user = user;

    await db.chains.insert(user.id, {
      chains: chains.array.map(({ coingeckoId, name, logo }) => ({
        name,
        logo,
        coingeckoId,
        isEnabled: true,
      })),
    });
  }
}

export const db = DB.getInstance();
