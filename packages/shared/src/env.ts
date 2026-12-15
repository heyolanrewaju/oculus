import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });

const envSchema = z.object({
  TURSO_DATABASE_URL: z.string(),
  TURSO_AUTH_TOKEN: z.string().optional(),
  ALCHEMY_API_KEY: z.string(),
  COINGECKO_PRO_API_KEY: z.string(),
  COINGECKO_DEMO_API_KEY: z.string(),
  PORT: z.coerce.number().default(3000),
  TELEGRAM_BOT_TOKEN: z.string().min(1, "Telegram token is required"),
});

export const env = envSchema.parse(process.env);
