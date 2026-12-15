import { and, eq } from "drizzle-orm";
import * as db from "@oculus/db";

type Db = typeof db.db;

interface Alert {
  id: number;
  name: string;
  userId: number;
  chainId: number;
  minumum?: number;
  updatedAt: string;
  createdAt: string;
  maximum?: number;
  isEnabled: boolean;
}

export class Alerts {
  private readonly database: Db = db.db

  constructor() { }

  async get() {
    const result = await this.database.select().from(db.alerts).all();
    return result;
  }

  async getById(alertId: number) {
    const result = await this.database
      .select()
      .from(db.alerts)
      .where(eq(db.alerts.id, alertId))
      .get();
    return result;
  }

  async getByUserId(userId: number) {
    const result = await this.database
      .select()
      .from(db.alerts)
      .where(eq(db.alerts.userId, userId))
      .get();
    return result;
  }

  async getByUserAndChainId(userId: number, chainId: number) {
    const result = await this.database
      .select()
      .from(db.alerts)
      .where(and(eq(db.alerts.userId, userId), eq(db.alerts.chainId, chainId)))
      .all();
    return result;
  }

  async create(params: {
    alert: Omit<Alert, "id" | "updatedAt" | "createdAt">
  }) {
    const { alert } = params;

    const created = await this.database
      .insert(db.alerts)
      .values(alert)
      .onConflictDoNothing({
        target: [db.alerts.userId, db.alerts.chainId, db.alerts.name]
      })
      .returning()
      .get();

    return created;
  }

  async update(alertId: number, params: {
    alert: Partial<Omit<Alert, "id" | "updatedAt" | "createdAt">>
  }) {
    const { alert } = params;

    const updated = await this.database
      .update(db.alerts)
      .set(alert)
      .where(eq(db.alerts.id, alertId))
      .returning()
      .get();

    return updated;
  }

  async delete(alertId: number) {
    const deleted = await this.database
      .delete(db.alerts)
      .where(eq(db.alerts.id, alertId))
      .returning()
      .get();

    return deleted;
  }
}

export const alerts = new Alerts();
