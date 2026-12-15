import { networks, Networks } from "./networks";
import { pools, Pools } from "./pools";

export class Onchain {
  readonly networks: Networks;
  readonly pools: Pools;
  private static instance: Onchain;

  constructor() {
    this.networks = networks;
    this.pools = pools;
  }

  static getInstance() {
    return (Onchain.instance ??= new Onchain());
  }
}

export const onchain = Onchain.getInstance();
