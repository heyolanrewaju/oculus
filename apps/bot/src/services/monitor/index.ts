import { Arbitrum } from "./arbitrum";
import { Base } from "./base";
import { CallbackFunction } from "./types";

export class Monitor {
  base: Base;
  arbitrum: Arbitrum;
  private static instance: Monitor | null = null;

  constructor(private readonly callback: CallbackFunction) {
    this.base = Base.getInstance(this.callback);
    this.arbitrum = Arbitrum.getInstance(this.callback);
  }

  static getInstance(callback: CallbackFunction) {
    if (!Monitor.instance) {
      return Monitor.instance = new Monitor(callback)
    };
    return Monitor.instance
  }
}
