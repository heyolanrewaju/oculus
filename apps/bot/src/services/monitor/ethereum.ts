import { createPublicClient, webSocket } from "viem";
import type { CallbackFunction, Factory, Token } from "./types";
import { mainnet } from "viem/chains";
import { env, logger } from "@oculus/shared";
import { PoolCreated, PairCreated } from "./abi";

export class Ethereum {
  private readonly client = client;
  private isLoading: boolean = false;
  private unwatchers: Array<() => void> = [];
  private static instance: Ethereum | null = null;

  constructor(private callback: CallbackFunction) { }

  private readonly factories: Array<Factory> = FACTORIES;

  static getInstance(callback: CallbackFunction): Ethereum {
    return Ethereum.instance ??= new Ethereum(callback);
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
  chain: mainnet,
  transport: webSocket("wss://eth-mainnet.g.alchemy.com/v2" + "/" + env.ALCHEMY_API_KEY)
});

const FACTORIES: Array<Factory> = [
  {
    type: 'v3',
    chain: 'ethereum',
    dex: 'Uniswap V3',
    address: '0x1F98431c8aD98523631AE4a59f267346ea31F984'
  },
  {
    type: 'v2',
    chain: 'ethereum',
    dex: 'Uniswap V2',
    address: '0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f'
  },
  {
    type: 'v2',
    chain: 'ethereum',
    dex: 'SushiSwap V2',
    address: '0x' /* VERIFY */
  },
  {
    type: 'v3',
    chain: 'ethereum',
    dex: 'PancakeSwap V3',
    address: '0x' /* VERIFY */
  },
];
