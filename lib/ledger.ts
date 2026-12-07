import { db } from "./db";
import { today, nextOccurrence, type Ledger } from "./finance";
import type { Mutation } from "./validation";
export async function settle(userId: string) {
    const through = today();
    // Lock due rules before reading their cursor. Each generated occurrence is also unique.
    await db.$transaction(async (tx) => {
        const due = await tx.$queryRaw<{
            id: string;
        }[]> `SELECT "id" FROM "Rule" WHERE "userId"=${userId} AND "nextDate"<=${through} ORDER BY "id" FOR UPDATE`;
        for (const { id } of due) {
            const r = await tx.rule.findUniqueOrThrow({ where: { id } });
            let date = r.nextDate;
            const pending = [];
            while (date <= through) {
                pending.push({ userId, title: r.title, amount: r.amount, category: r.category, payment: r.payment, date, occurrence: r.id + ":" + date });
                date = nextOccurrence(date, r.cadence, r.anchor);
            }
            if (pending.length)
                await tx.expense.createMany({ data: pending, skipDuplicates: true });
            await tx.rule.update({ where: { id }, data: { nextDate: date } });
        }
    });
}
export async function readLedger(userId: string): Promise<Ledger> {
    await settle(userId);
    return db.user.findUniqueOrThrow({ where: { id: userId }, select: { name: true, email: true, expenses: { select: { id: true, title: true, amount: true, category: true, date: true, payment: true, note: true, location: true, occurrence: true }, orderBy: [{ date: "desc" }, { id: "desc" }] }, budgets: { select: { id: true, month: true, category: true, amount: true } }, rules: { select: { id: true, title: true, amount: true, category: true, payment: true, cadence: true, nextDate: true, anchor: true }, orderBy: { nextDate: "asc" } } } });
}
export async function change(userId: string, m: Mutation) {
    switch (m.kind) {
        case "expense": return m.id ? db.expense.update({ where: { id: m.id, userId }, data: m.data }) : db.expense.create({ data: { ...m.data, userId } });
        case "deleteExpense": return db.expense.delete({ where: { id: m.id, userId } });
        case "budget": return db.budget.upsert({ where: { userId_month_category: { userId, month: m.data.month, category: m.data.category } }, create: { ...m.data, userId }, update: { amount: m.data.amount } });
        case "deleteBudget": return db.budget.delete({ where: { id: m.id, userId } });
        case "rule": {
            const data = { ...m.data, anchor: Number(m.data.nextDate.slice(-2)) };
            if (!m.id)
                return db.rule.create({ data: { ...data, userId } });
            const id = m.id;
            return db.$transaction(async (tx) => {
                await tx.$queryRaw `SELECT "id" FROM "Rule" WHERE "id"=${id} AND "userId"=${userId} FOR UPDATE`;
                const before = await tx.rule.findUniqueOrThrow({ where: { id, userId } });
                if (before.nextDate === data.nextDate && before.cadence === data.cadence)
                    data.anchor = before.anchor;
                return tx.rule.update({ where: { id, userId }, data });
            });
        }
        case "deleteRule": return db.rule.delete({ where: { id: m.id, userId } });
        case "profile": return db.user.update({ where: { id: userId }, data: m.data });
    }
}
