import { and, eq } from "drizzle-orm";
import * as db from "@oculus/db";

type Database = typeof db.db;

interface Chain {
  id: number;
  name: string;
  logo: string;
  userId: number;
  isEnabled: boolean;
  createdAt: string;
  coingeckoId: string;
}


export class Chains {
  private readonly database: Database = db.db;

  constructor() { }

  async get() {
    const result = await this.database.select().from(db.chains).all();
    return result;
  }

  async getById(chainId: number) {
    const selected = await this.database
      .select()
      .from(db.chains)
      .where(eq(db.chains.id, chainId))
      .get();
    return selected;
  }

  async getByUserId(userId: number, enabled?: boolean) {
    const rule = enabled ? and(eq(db.chains.userId, userId), eq(db.chains.isEnabled, enabled)) : eq(db.chains.userId, userId)


    const result = await this.database
      .select()
      .from(db.chains)
      .where(rule)
      .all();
    return result;
  }



  async insert(userId: number, params: {
    chains: Omit<Chain, "id" | "createdAt" | "userId">[]
  }) {
    const { chains } = params;

    const existing = (await this.getByUserId(userId)).length > 0;

    if (existing) return existing;

    const result = await this.database
      .insert(db.chains)
      .values(chains.map((c) => ({ ...c, userId })))
      .onConflictDoNothing({
        target: [db.chains.userId, db.chains.coingeckoId]
      })
      .returning();
    return result;
  }

  async update(chainId: number, params: {
    chain: Partial<Omit<Chain, "id" | "createdAt">>
  }) {
    const { chain } = params;

    const updated = await this.database
      .update(db.chains)
      .set(chain)
      .where(eq(db.chains.id, chainId))
      .returning()
      .get();

    return updated;
  }

  async delete(chainId: number) {
    const deleted = await this.database
      .delete(db.chains)
      .where(eq(db.chains.id, chainId))
      .returning()
      .get();

    return deleted;
  }
}

export const chains = new Chains()
