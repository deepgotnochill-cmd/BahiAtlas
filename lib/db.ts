import { PrismaClient } from "@prisma/client";
const globalDB = globalThis as unknown as {
    expenseDb?: PrismaClient;
};
export const db = globalDB.expenseDb ?? new PrismaClient();
if (process.env.NODE_ENV !== "production")
    globalDB.expenseDb = db;
