import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool, type PoolClient } from "pg";

type GotConnection = (err: Error | undefined, client: PoolClient | undefined, done: (release?: unknown) => void) => void;

// On Vercel the server sleeps between visits, and meanwhile the database hangs
// up on connections nobody uses. The first question after waking then failed:
// that is how a client who had just paid could see "Page not found". So after
// a quiet spell this pool throws its old connections away and opens a new one.
const QUIET_MS = 15_000;

class WakingPool extends Pool {
  private lastUsed = Date.now();

  override connect(): Promise<PoolClient>;
  override connect(callback: GotConnection): void;
  override connect(callback?: GotConnection): Promise<PoolClient> | void {
    if (Date.now() - this.lastUsed > QUIET_MS) {
      // Requests are served in order, so these take the old connections first.
      for (let i = this.idleCount; i > 0; i--) super.connect((_err, _client, done) => done(true));
    }
    this.lastUsed = Date.now();
    return callback ? super.connect(callback) : super.connect();
  }
}

function connect(): PrismaClient {
  const pool = new WakingPool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 15_000 });
  // Prisma 7 talks to Postgres through this adapter.
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

// Hot reload in development would otherwise open a new pool on every change.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? connect();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
