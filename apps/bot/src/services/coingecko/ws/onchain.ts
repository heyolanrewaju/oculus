import { price, Price } from "./price";
import { pools, Pools } from "./pools";
import { tokens, Tokens } from "./tokens";

export class Onchain {
  readonly price: Price;
  readonly pools: Pools;
  readonly tokens: Tokens;
  private static instance: Onchain;

  constructor() {
    this.price = price;
    this.pools = pools;
    this.tokens = tokens;
  }

  static getInstance() {
    return (Onchain.instance ??= new Onchain());
  }
}

export const onchain = Onchain.getInstance();
