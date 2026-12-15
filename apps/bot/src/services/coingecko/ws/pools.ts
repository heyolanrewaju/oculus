import { Base } from "./base";

export interface PoolStatsWindow {
  b: number;
  s: number;
  by: number;
  sl: number;
  bvo: number;
  svo: number;
}

export interface PoolStatsUpdate {
  c: string;
  n: string;
  pa: string;
  m5: PoolStatsWindow;
  m15: PoolStatsWindow;
  m30: PoolStatsWindow;
  h1: PoolStatsWindow;
  h6: PoolStatsWindow;
  h24: PoolStatsWindow;
  t: number;
}

export class Pools extends Base<PoolStatsUpdate> {
  private static instance: Pools;

  constructor() {
    super("OnchainPoolStats");
  }

  static getInstance() {
    return (Pools.instance ??= new Pools());
  }

  getStats(pools: Array<string>, onUpdate: (update: PoolStatsUpdate) => void) {
    return this.subscribe({ "network_id:pool_addresses": pools, action: "set_pools" }, onUpdate);
  }
}

export const pools = Pools.getInstance();
