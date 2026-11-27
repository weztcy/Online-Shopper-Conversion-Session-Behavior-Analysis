import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';

const globalForPg = globalThis as unknown as {
  pgliteInstance?: PGlite;
  pgliteReady?: Promise<PGlite>;
};

export async function getDb(): Promise<PGlite> {
  if (globalForPg.pgliteInstance) {
    return globalForPg.pgliteInstance;
  }
  if (!globalForPg.pgliteReady) {
    const pgDataDir = path.resolve(process.cwd(), 'pgdata');
    const instance = new PGlite(pgDataDir);
    globalForPg.pgliteReady = instance.waitReady.then(() => {
      globalForPg.pgliteInstance = instance;
      return instance;
    });
  }
  return globalForPg.pgliteReady;
}
