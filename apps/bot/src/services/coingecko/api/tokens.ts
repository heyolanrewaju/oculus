import { Base } from "./base";
import type { TokenGetAddressParams } from "@coingecko/coingecko-typescript/resources/onchain/networks/tokens/tokens";

export class Tokens extends Base {
  private static instance: Tokens;

  constructor() {
    super();
  }

  static getInstance() {
    return (Tokens.instance ??= new Tokens());
  }

  async multi() {
    return {
      getData: async (addresses: Array<string>, opts: { network: string }) => {
        const res = await this.client.onchain.networks.tokens.multi.getAddresses(
          addresses.join(","),
          opts,
        );
        return res.data;
      },
    };
  }

  async getData(address: string, opts: TokenGetAddressParams) {
    const res = await this.client.onchain.networks.tokens.getAddress(address, {
      include: "top_pools",
      ...opts,
    });
    return res;
  }

  async getInfo(address: string, opts: { network: string }) {
    const res = await this.client.onchain.networks.tokens.info.get(address, opts);
    return res.data;
  }
}

export const tokens = Tokens.getInstance();
