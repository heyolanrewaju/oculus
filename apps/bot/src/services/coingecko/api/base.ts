import { env } from "@oculus/shared";
import { Coingecko } from "@coingecko/coingecko-typescript";


export abstract class Base {
  public client: Coingecko;

  constructor() {
    this.client = new Coingecko({
      maxRetries: 5,
      proAPIKey: null,
      timeout: 30_000,
      environment: "demo",
      demoAPIKey: env.COINGECKO_DEMO_API_KEY,
    });
  }
}
