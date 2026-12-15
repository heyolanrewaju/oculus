import { Base } from "./base";

export interface SimpleTokenPriceUpdate {
  c: string;
  n: string;
  ta: string;
  p: number | null;
  pp: number | null;
  m: number | null;
  v: number | null;
  r: number | null;
  tr: number | null;
  pa: string | null;
  t: number;
}

export class Price extends Base<SimpleTokenPriceUpdate> {
  private static instance: Price;

  constructor() {
    super("OnchainSimpleTokenPrice");
  }

  static getInstance() {
    return (Price.instance ??= new Price());
  }

  getSimpleTokenPrice(tokens: Array<string>, onUpdate: (update: SimpleTokenPriceUpdate) => void) {
    return this.subscribe({ "network_id:token_addresses": tokens, action: "set_tokens" }, onUpdate);
  }
}

export const price = Price.getInstance();
