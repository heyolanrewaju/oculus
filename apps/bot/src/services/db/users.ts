import { eq } from "drizzle-orm";
import * as db from "@oculus/db";

type Db = typeof db.db;

interface User {
  id: number;
  chatId: number;
  createdAt: string;
}

export class Users {
  private readonly database: Db = db.db

  constructor() { }

  async get() {
    const result = await this.database.select().from(db.users).all();
    return result
  }

  async getById(userId: number) {
    const result = await this.database
      .select()
      .from(db.users)
      .where(eq(db.users.id, userId))
      .get();
    return result;
  }


  async create(params: {
    user: Omit<User, "id" | "createdAt">
  }) {
    const { user } = params;

    const existing = await this.database
      .select()
      .from(db.users)
      .where(eq(db.users.chatId, user.chatId))
      .get();

    if (existing) return existing;

    return await this.database
      .insert(db.users)
      .values(user)
      .returning()
      .get();
  }
}


export const users = new Users()
