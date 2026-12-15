import { Base } from "./base";
import { pools, Pools } from "./pools";
import { tokens, Tokens } from "./tokens";

export class Networks extends Base {
  readonly pools: Pools;
  readonly tokens: Tokens;
  private static instance: Networks;

  constructor() {
    super();
    this.pools = pools;
    this.tokens = tokens;
  }

  static getInstance() {
    return Networks.instance ??= new Networks();
  }

  async get(page: 1 | 2 | 3 = 1) {
    const res = await this.client.onchain.networks.get({ page });
    return res.data;
  }
}

export const networks = Networks.getInstance();
