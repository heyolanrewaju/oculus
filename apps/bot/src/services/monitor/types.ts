import { Address } from "viem";
import { Keys } from "@oculus/shared";

export type CallbackFunction = (token: Token) => void | Promise<void>

export interface Factory {
  dex: string;
  chain: Keys;
  address: Address;
  type: "v3" | "v2";
}

export interface Token {
  dex: string;
  chain: Keys;
  address: Address;
  tokens: Array<Address>;
  blockNumber: bigint | null;
}
