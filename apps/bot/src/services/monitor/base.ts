import { createPublicClient, webSocket } from "viem";
import type { CallbackFunction, Factory, Token } from "./types";
import { base } from "viem/chains";
import { env, logger } from "@oculus/shared";
import { PoolCreated, PairCreated } from "./abi";

export class Base {
  private readonly client = client;
  private isLoading: boolean = false;
  private unwatchers: Array<() => void> = [];
  private static instance: Base | null = null;

  constructor(private callback: CallbackFunction) { }

  private readonly factories: Array<Factory> = FACTORIES;

  static getInstance(callback: CallbackFunction): Base {
    return Base.instance ??= new Base(callback);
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
  chain: base,
  transport: webSocket("wss://base-mainnet.g.alchemy.com/v2" + "/" + env.ALCHEMY_API_KEY)
});

const FACTORIES: Array<Factory> = [
  {
    type: 'v3',
    chain: 'base',
    dex: 'Uniswap V3',
    address: '0x33128a8fC17869897dcEA68Ed0266d177b2f50b0',
  },
  {
    type: 'v3',
    chain: 'base',
    dex: 'Aerodrome Slipstream',
    address: '0x5e7BB104d84c7CB9B682Aa05279EaB15F4eDd7A9',
  },
  {
    type: 'v2',
    chain: 'base',
    dex: 'Aerodrome V2',
    address: '0x420dd381b31aef6683db6b902084cb0ffece40da',
  },
  {
    type: 'v2',
    chain: 'base',
    dex: 'BaseSwap V2',
    address: '0xFDa619b6d20975be80A10332cD39b9a4b0FAa8BB',
  },
  {
    type: 'v2',
    chain: 'base',
    dex: 'Uniswap V2',
    address: '0x8909Dc15e40173Ff4699343b6eB8132c65e18eC6',
  },
];
