import Decimal from 'decimal.js';

export interface SignalData {
  buys: number;
  marketCap: number;
  buyVolume: number;
  participants: number;
}

export function calculateSignalScore(data: SignalData): number {
  let score = 0;

  if (data.buyVolume > 50) score += 20;
  if (data.participants >= 2) score += 15;
  // Add your "fast half of window" logic here

  return Math.min(score, 100);
}
