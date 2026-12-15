import { RpcProvider } from 'starknet';
import { env, logger } from '@oculus/shared';

export const starknetProvider = new RpcProvider({
  nodeUrl: env.STARKNET_RPC_URL
});

export async function startBlockchainListener() {
  logger.info("Starting Starknet mempool/event listener...");
  // In the future, you will add your WebSocket or polling logic here.
}
