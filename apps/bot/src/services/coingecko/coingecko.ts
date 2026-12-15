import { API, api } from "./api";
import { ws } from "./ws";

export class Coingecko {
  readonly ws: typeof ws;
  readonly api: API;
  private static instance: Coingecko;

  constructor() {
    this.api = api;
    this.ws = ws;
  }

  static getInstance() {
    return (Coingecko.instance ??= new Coingecko());
  }
}

export const coingecko = Coingecko.getInstance();
