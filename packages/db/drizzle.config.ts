import type { Config } from 'drizzle-kit';
import { env } from "@oculus/shared";
import { resolveDatabaseUrl } from './src/url';

export default {
  out: './drizzle',
  dialect: 'turso',
  schema: './src/schema.ts',
  dbCredentials: {
    url: resolveDatabaseUrl(env.TURSO_DATABASE_URL),
    authToken: env.TURSO_AUTH_TOKEN,
  },
} satisfies Config;
