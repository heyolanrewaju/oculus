export const CHAINS = {
  ethereum: {
    name: "Ethereum",
    logo: "https://app.dynamic.xyz/assets/networks/eth.svg",
    coingeckoId: "eth",
  },
  bsc: {
    name: "BNB Chain",
    logo: "https://cms.oku.trade/cdn/public/chains/bsc-logo.svg",
    coingeckoId: "bsc",
  },
  polygon: {
    name: "Polygon",
    logo: "https://app.dynamic.xyz/assets/networks/polygon.svg",
    coingeckoId: "polygon_pos",
  },
  avalanche: {
    name: "Avalanche",
    logo: "https://app.dynamic.xyz/assets/networks/avax.svg",
    coingeckoId: "avax",
  },
  arbitrum: {
    name: "Arbitrum",
    logo: "https://app.dynamic.xyz/assets/networks/arbitrum.svg",
    coingeckoId: "arbitrum",
  },
  optimism: {
    name: "Optimism",
    logo: "https://app.dynamic.xyz/assets/networks/optimism.svg",
    coingeckoId: "optimism",
  },
  solana: {
    name: "Solana",
    logo: "https://images.toruswallet.io/solana.svg",
    coingeckoId: "solana",
  },
  aptos: {
    name: "Aptos",
    logo: "",
    coingeckoId: "aptos",
  },
  zksync: {
    name: "zkSync",
    logo: "",
    coingeckoId: "zksync",
  },
  "polygon-zkevm": {
    name: "Polygon zkEVM",
    logo: "",
    coingeckoId: "polygon-zkevm",
  },
  "sui-network": {
    name: "Sui Network",
    logo: "",
    coingeckoId: "sui-network",
  },
  "starknet-alpha": {
    name: "Starknet",
    logo: "",
    coingeckoId: "starknet-alpha",
  },
  mantle: {
    name: "Mantle",
    logo: "",
    coingeckoId: "mantle",
  },
  base: {
    name: "Base",
    logo: "https://app.dynamic.xyz/assets/networks/base.svg",
    coingeckoId: "base",
  },
  beam: {
    name: "Beam",
    logo: "",
    coingeckoId: "beam",
  },
  scroll: {
    name: "Scroll",
    logo: "",
    coingeckoId: "scroll",
  },
  ton: {
    name: "TON",
    logo: "",
    coingeckoId: "ton",
  },
  "x-layer": {
    name: "X Layer",
    logo: "",
    coingeckoId: "x-layer",
  },
  tron: {
    name: "Tron",
    logo: "",
    coingeckoId: "tron",
  },
  abstract: {
    name: "Abstract",
    logo: "",
    coingeckoId: "abstract",
  },
  unichain: {
    name: "Unichain",
    logo: "",
    coingeckoId: "unichain",
  },
  story: {
    name: "Story",
    logo: "https://images.ctfassets.net/5ei3wx54t1dp/DgbSjv7nqqMTV2oJ2Ucsu/3df3675c996f4fcf36ff17d8008135d7/S_white.svg",
    coingeckoId: "story",
  },
  hyperevm: {
    name: "HyperEVM",
    logo: "https://www.web3icons.io/networks/hyper-evm",
    coingeckoId: "hyperevm",
  },
  near: {
    name: "NEAR",
    logo: "https://www.web3icons.io/networks/near-protocol",
    coingeckoId: "near",
  },
  monad: {
    name: "Monad",
    logo: "https://www.web3icons.io/networks/monad",
    coingeckoId: "monad",
  },
  stellar: {
    name: "Stellar",
    logo: "",
    coingeckoId: "stellar",
  },
  robinhood: {
    name: "Robinhood",
    logo: "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/chains/robinhood.svg",
    coingeckoId: "robinhood",
  },
  stable: {
    name: "Stable",
    logo: "",
    coingeckoId: "stable",
  },
  arc: {
    name: "Arc",
    logo: "https://proicons.com/icon/629377.svg",
    coingeckoId: "arc",
  },
  elysium: {
    name: "Elysium",
    logo: "https://elysium.kinetiq.xyz/logo.svg",
    coingeckoId: "elysium",
  },
} as const satisfies Record<string, Config>;

export interface Config {
  readonly name: string;
  readonly logo: string;
  readonly coingeckoId: string;
}

export type Keys = keyof typeof CHAINS;
export type Chain = (typeof CHAINS)[Keys];

export class Chains {
  readonly array: Array<Chain>;
  readonly object: typeof CHAINS;
  private static instance: Chains | null = null;

  constructor() {
    this.object = CHAINS;
    this.array = Object.values(CHAINS);
  }

  static getInstance() {
    return Chains.instance ??= new Chains
  }
}

export const chains = Chains.getInstance();
