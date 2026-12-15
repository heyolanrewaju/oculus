import { and, eq } from "drizzle-orm";
import * as db from "@oculus/db";

type Db = typeof db.db;

export interface Tracker {
  id: number;
  userId: number;
  type: string;
  network: string;
  events: string[];
  isEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Trackers {
  private readonly database: Db = db.db;

  constructor() {}

  async get() {
    const result = await this.database.select().from(db.trackers).all();
    return result;
  }

  async getById(trackerId: number) {
    const result = await this.database
      .select()
      .from(db.trackers)
      .where(eq(db.trackers.id, trackerId))
      .get();
    return result;
  }

  async getByUserId(userId: number) {
    const result = await this.database
      .select()
      .from(db.trackers)
      .where(eq(db.trackers.userId, userId))
      .all();
    return result;
  }

  async getByUserAndNetwork(userId: number, network: string) {
    const result = await this.database
      .select()
      .from(db.trackers)
      .where(and(eq(db.trackers.userId, userId), eq(db.trackers.network, network)))
      .all();
    return result;
  }

  async getByNetwork(network: string) {
    const result = await this.database
      .select()
      .from(db.trackers)
      .where(eq(db.trackers.network, network))
      .all();
    return result;
  }

  async create(params: { tracker: Omit<Tracker, "id" | "updatedAt" | "createdAt"> }) {
    const { tracker } = params;

    const created = await this.database.insert(db.trackers).values(tracker).returning().get();

    return created;
  }

  async update(
    trackerId: number,
    params: {
      tracker: Partial<Omit<Tracker, "id" | "updatedAt" | "createdAt">>;
    },
  ) {
    const { tracker } = params;

    const updated = await this.database
      .update(db.trackers)
      .set(tracker)
      .where(eq(db.trackers.id, trackerId))
      .returning()
      .get();

    return updated;
  }

  async delete(trackerId: number) {
    const deleted = await this.database
      .delete(db.trackers)
      .where(eq(db.trackers.id, trackerId))
      .returning()
      .get();

    return deleted;
  }
}

export const trackers = new Trackers();
