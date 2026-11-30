import { z } from "zod";
import { categories, payments, validDay } from "./finance";
const amount = z.number().int().positive().max(2147483647);
const title = z.string().trim().min(1).max(100);
const day = z.string().refine(validDay, "Enter a valid date.");
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const field = { title, amount, category: z.enum(categories), payment: z.enum(payments) };
export const expense = z.object({ ...field, date: day, note: z.string().trim().max(600), location: z.string().trim().max(100) });
const id = z.string().min(1).max(80);
export const mutation = z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("expense"), id: id.optional(), data: expense }),
    z.object({ kind: z.literal("deleteExpense"), id }),
    z.object({ kind: z.literal("budget"), data: z.object({ month, category: z.enum(["Overall", ...categories]), amount }) }),
    z.object({ kind: z.literal("deleteBudget"), id }),
    z.object({ kind: z.literal("rule"), id: id.optional(), data: z.object({ ...field, nextDate: day.refine(v => v >= "2000-01-01" && v <= "2100-12-31", "Enter a schedule date between 2000 and 2100."), cadence: z.enum(["Monthly", "Weekly"]) }) }),
    z.object({ kind: z.literal("deleteRule"), id }),
    z.object({ kind: z.literal("profile"), data: z.object({ name: z.string().trim().min(1).max(60) }) })
]);
export type Mutation = z.infer<typeof mutation>;
export const signup = z.object({ name: z.string().trim().min(1).max(60), email: z.string().trim().email().max(254).transform(x => x.toLowerCase()), password: z.string().min(12).max(128) });
