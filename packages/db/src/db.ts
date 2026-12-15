import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import { env } from '@oculus/shared';
import { resolveDatabaseUrl } from './url';
import * as schema from './schema';

export const client = createClient({
  url: resolveDatabaseUrl(env.TURSO_DATABASE_URL),
  authToken: env.TURSO_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
