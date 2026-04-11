import { db } from "./db";
import { questions, results, type Question, type InsertQuestion, type InsertResult, type Result } from "@shared/schema";
import { eq, count } from "drizzle-orm";

export interface IStorage {
  getAllQuestions(): Promise<Question[]>;
  createResult(result: InsertResult): Promise<Result>;
  seedQuestions(questions: InsertQuestion[]): Promise<void>;
  countQuestions(): Promise<number>;
  getQuestion(id: number): Promise<Question | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getAllQuestions(): Promise<Question[]> {
    return await db.select().from(questions);
  }

  async getQuestion(id: number): Promise<Question | undefined> {
    const [q] = await db.select().from(questions).where(eq(questions.id, id));
    return q;
  }

  async createResult(result: InsertResult): Promise<Result> {
    const [res] = await db.insert(results).values(result).returning();
    return res;
  }

  async seedQuestions(qs: InsertQuestion[]): Promise<void> {
    if (qs.length === 0) return;
    await db.insert(questions).values(qs);
  }

  async countQuestions(): Promise<number> {
    const [res] = await db.select({ count: count() }).from(questions);
    return res.count;
  }
}

export const storage = new DatabaseStorage();
