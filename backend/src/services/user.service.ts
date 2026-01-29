import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import type { User } from "../types/index.js";

export interface UpdateUserInput {
  name?: string;
  role?: string;
}

export class UserService {
  async findById(id: string): Promise<User | null> {
    const results = await db.select().from(users).where(eq(users.id, id));
    return results[0] || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const results = await db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return results[0] || null;
  }

  async updateRole(id: string, role: string): Promise<User> {
    const existing = await this.findById(id);
    if (!existing) {
      throw Object.assign(new Error("User not found"), { statusCode: 404 });
    }

    await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, id));

    const updated = await this.findById(id);
    if (!updated) {
      throw new Error("Failed to update user");
    }
    return updated;
  }

  async findAll(): Promise<User[]> {
    return await db.select().from(users);
  }
}

export const userService = new UserService();
