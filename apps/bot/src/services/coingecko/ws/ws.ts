import { onchain, Onchain } from "./onchain";

export class WS {
  readonly onchain: Onchain;
  private static instance: WS;

  constructor() {
    this.onchain = onchain;
  }

  static getInstance() {
    return (WS.instance ??= new WS());
  }
}

export const ws = WS.getInstance();
