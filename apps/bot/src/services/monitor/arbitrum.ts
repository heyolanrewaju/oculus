import { createPublicClient, webSocket } from "viem";
import type { CallbackFunction, Factory, Token } from "./types";
import { arbitrum } from "viem/chains";
import { env, logger } from "@oculus/shared";
import { PairCreated, PoolCreated } from "./abi";

export class Arbitrum {
  private readonly client = client;
  private isLoading: boolean = false;
  private unwatchers: Array<() => void> = [];
  private static instance: Arbitrum | null = null;

  constructor(private callback: CallbackFunction) { }

  private readonly factories: Array<Factory> = FACTORIES;

  static getInstance(callback: CallbackFunction): Arbitrum {
    return Arbitrum.instance ??= new Arbitrum(callback);
  }

  private dispatch(token: Token) {
    Promise.resolve(this.callback(token)).catch((err) => {
      logger.error({ err }, `${token.chain} token handler failed`)
    });
  }

  private watchV3(factory: Factory) {
    return client.watchContractEvent({
      abi: [PoolCreated],
      eventName: "PoolCreated",
      address: factory.address,
      onLogs: (logs) => {
        for (const log of logs) {
          const pool = log.args.pool;
          const token1 = log.args.token1;
          const token0 = log.args.token0;

          if (!token0 || !token1 || !pool) continue;

          this.dispatch({
            address: pool,
            dex: factory.dex,
            chain: factory.chain,
            tokens: [token0, token1],
            blockNumber: log.blockNumber,
          })
        }

      }
    })
  }

  private watchV2(factory: Factory) {

    return this.client.watchContractEvent({
      abi: [PairCreated],
      eventName: "PairCreated",
      address: factory.address,
      onLogs: (logs) => {
        for (const log of logs) {
          const pair = log.args.pair;
          const token1 = log.args.token1;
          const token0 = log.args.token0;

          if (!token0 || !token1 || !pair) continue;

          this.dispatch({
            address: pair,
            dex: factory.dex,
            chain: factory.chain,
            tokens: [token0, token1],
            blockNumber: log.blockNumber,
          });
        }
      },
      onError: (err) => {
        console.error(`[${factory.chain} ${factory.dex}]: `, err)
      }
    })
  }

  start(): void {
    if (this.isLoading) return;
    this.isLoading = true;

    for (const factory of this.factories) {
      let unwatch;
      switch (factory.type) {
        case "v2": {
          unwatch = this.watchV2(factory);
          break;
        }
        case "v3": {
          unwatch = this.watchV3(factory);
          break;
        }
      }
      this.unwatchers.push(unwatch)
    }
  }

  stop(): void {
    for (const unwatch of this.unwatchers) {
      try {
        unwatch()
      } catch (err) {
        console.error(err)
      }
    }
  }
}

const client = createPublicClient({
  chain: arbitrum,
  transport: webSocket("wss://arb-mainnet.g.alchemy.com/v2" + "/" + env.ALCHEMY_API_KEY)
});

const FACTORIES: Array<Factory> = [
  {
    type: 'v3',
    chain: 'arbitrum',
    dex: 'Uniswap V3',
    address: '0x1F98431c8aD98523631AE4a59f267346ea31F984',
  },
  {
    type: 'v3',
    chain: 'arbitrum',
    dex: 'Camelot V3',
    address: '0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B',
  },
  {
    type: 'v2',
    chain: 'arbitrum',
    dex: 'Camelot V2',
    address: '0x6EcCab422D763aC031Ecd1D1F240E87dAE934a6b',
  },
  {
    type: 'v2',
    chain: 'arbitrum',
    dex: 'Sushi V2',
    address: '0xc35DADB65012eC5796536bD9864eD877315Cf365',
  },
];
