import { Base } from "./base";
import type { PoolGetAddressParams } from "@coingecko/coingecko-typescript/resources/onchain/networks/pools";

export class Pools extends Base {
  private static instance: Pools;

  constructor() {
    super();
  }

  static getInstance() {
    return (Pools.instance ??= new Pools());
  }

  async multi() {
    return {
      getData: async (addresses: Array<string>, opts: { network: string }) => {
        const res = await this.client.onchain.networks.pools.multi.getAddresses(
          addresses.join(","),
          opts,
        );
        return res.data;
      },
    };
  }

  async getData(address: string, opts: PoolGetAddressParams) {
    const res = await this.client.onchain.networks.pools.getAddress(address, opts);
    return res.data;
  }

  async getInfo(address: string, opts: { network: string }) {
    const res = await this.client.onchain.networks.pools.info.get(address, opts);
    return res.data;
  }
}

export const pools = Pools.getInstance();
