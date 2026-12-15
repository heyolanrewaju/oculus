import { onchain, Onchain } from "./onchain";

export class API {
  readonly onchain: Onchain
  private static instance: API;

  constructor() {
    this.onchain = onchain
  }

  static getInstance() {
    return API.instance ??= new API()
  }
}

export const api = API.getInstance();
