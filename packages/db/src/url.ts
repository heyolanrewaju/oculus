import path from 'node:path';
import { fileURLToPath } from 'node:url';

// packages/db/src → ../../../ = monorepo root
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

export function resolveDatabaseUrl(raw: string) {
  if (!raw.startsWith('file:')) return raw;

  const filePath = raw.slice('file:'.length);
  if (path.isAbsolute(filePath)) return raw;

  return `file:${path.join(ROOT, filePath)}`;
}
