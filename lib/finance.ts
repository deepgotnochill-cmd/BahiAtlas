export const categories = ["Food", "Transport", "Rent/PG", "College", "Shopping", "Bills", "Subscriptions", "Health", "Entertainment", "Travel", "Family", "Miscellaneous"] as const;
export const payments = ["UPI", "Cash", "Debit card", "Credit card", "Bank transfer"] as const;
export const colors = ["#e5e5e5", "#8d9fab", "#aa91ac", "#c6ae8d", "#868686", "#c58e91", "#a4a1bf", "#bba5a0", "#7987a6", "#aaa29a", "#bcadbd", "#929397"];
export const sections = ["Dashboard", "Transactions", "Analytics", "Budgets", "Recurring expenses", "Settings"] as const;
export const paths = ["/dashboard", "/transactions", "/analytics", "/budgets", "/recurring", "/settings"];
export type Expense = {
    id: string;
    title: string;
    amount: number;
    category: string;
    date: string;
    payment: string;
    note: string;
    location: string;
};
export type Budget = {
    id: string;
    month: string;
    category: string;
    amount: number;
};
export type Rule = {
    id: string;
    title: string;
    amount: number;
    category: string;
    payment: string;
    cadence: string;
    nextDate: string;
    anchor: number;
};
export type Ledger = {
    name: string;
    email: string;
    expenses: Expense[];
    budgets: Budget[];
    rules: Rule[];
};
export function today() {
    const fields = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    return ["year", "month", "day"].map(k => fields.find(v => v.type === k)!.value).join("-");
}
export function validDay(value: string) { if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false; const d = new Date(value + "T12:00:00Z"); return Number.isFinite(d.valueOf()) && d.toISOString().slice(0, 10) === value; }
export function money(paise: number) { return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(paise / 100); }
export function amountInPaise(value: string) {
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(value.trim()))
        throw Error("Enter a positive amount with up to two decimal places.");
    const [whole, fraction = ""] = value.trim().split(".");
    const amount = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
    if (amount < 1 || amount > 2147483647)
        throw Error("Enter an amount between ₹0.01 and ₹2,14,74,836.47.");
    return amount;
}
export function offsetDay(day: string, offset: number) { const d = new Date(day + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + offset); return d.toISOString().slice(0, 10); }
export function monthOffset(month: string, offset: number) { const d = new Date(month + "-01T12:00:00Z"); d.setUTCMonth(d.getUTCMonth() + offset); return d.toISOString().slice(0, 7); }
export function monthName(month: string, short = false) { return new Date(month + "-01T12:00:00Z").toLocaleDateString("en-IN", { month: short ? "short" : "long", ...(!short && { year: "numeric" }), timeZone: "UTC" }); }
export function nextOccurrence(day: string, cadence: string, anchor: number) {
    if (cadence === "Weekly")
        return offsetDay(day, 7);
    const next = monthOffset(day.slice(0, 7), 1);
    const last = Number(offsetDay(monthOffset(next, 1) + "-01", -1).slice(-2));
    return next + "-" + String(Math.min(last, anchor)).padStart(2, "0");
}
export function report(ledger: Ledger, month: string, asOf = today()) {
    const all = ledger.expenses;
    const rows = all.filter(r => r.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
    const sum = (items: Expense[]) => items.reduce((n, r) => n + r.amount, 0);
    const total = sum(rows);
    const groups = categories.map((name, i) => ({ name, value: sum(rows.filter(r => r.category === name)), color: colors[i] })).filter(g => g.value > 0).sort((a, b) => b.value - a.value);
    const limits = ledger.budgets.filter(b => b.month === month);
    const budget = limits.find(b => b.category === "Overall")?.amount ?? 0;
    const comparison = limits.map(b => ({ name: b.category, limit: b.amount, actual: b.category === "Overall" ? total : groups.find(g => g.name === b.category)?.value ?? 0 }));
    const end = offsetDay(monthOffset(month, 1) + "-01", -1);
    const cutoff = asOf < end ? asOf : end;
    const spentToDate = sum(rows.filter(r => r.date <= cutoff));
    const estimated = asOf < month + "-01" ? 0 : Math.round(spentToDate * Number(end.slice(-2)) / Number(cutoff.slice(-2)));
    const trend = Array.from({ length: 6 }, (_, i) => { const key = monthOffset(month, i - 5); return { name: monthName(key, true), value: sum(all.filter(r => r.date.startsWith(key))) }; });
    const weeks = Array.from({ length: Math.ceil(Number(end.slice(-2)) / 7) }, (_, i) => ({ name: "Week " + (i + 1), value: sum(rows.filter(r => Math.floor((Number(r.date.slice(-2)) - 1) / 7) === i)) }));
    const plan = month === asOf.slice(0, 7) ? {
        days: Number(end.slice(-2)) - Number(asOf.slice(-2)) + 1,
        reserved: ledger.rules.reduce((sum, rule) => {
            for (let due = rule.nextDate; due > asOf && due <= end; due = nextOccurrence(due, rule.cadence, rule.anchor))
                sum += rule.amount;
            return sum;
        }, 0)
    } : null;
    return { plan, rows, total, budget, groups, comparison, estimated, trend, weeks, todaySpend: sum(all.filter(r => r.date === asOf)), weekSpend: sum(all.filter(r => r.date >= offsetDay(asOf, -6) && r.date <= asOf)) };
}
export function previewPurchase(available: number, days: number, input: string) {
    let purchase = 0;
    if (input.trim() && !/^0+([.]0{1,2})?$/.test(input.trim())) {
        try { purchase = amountInPaise(input); }
        catch { return "Enter a positive rupee amount with up to two decimal places."; }
    }
    const left = available - purchase;
    return left < 0 ? money(-left) + " over budget" : money(Math.floor(left / days)) + " per day";
}
export function csv(rows: Expense[]) {
    const cell = (input: string) => { const text = /^[\s]*[=+@-]|^[\t\r\n]/.test(input) ? "'" + input : input; return '"' + text.replace(/"/g, '""') + '"'; };
    return "\uFEFF" + [["Date", "Title", "Amount (INR)", "Category", "Payment method", "Note", "Location"], ...rows.map(r => [r.date, r.title, (r.amount / 100).toFixed(2), r.category, r.payment, r.note, r.location])].map(row => row.map(cell).join(",")).join("\r\n");
}
export function emptyLedger(): Ledger {
    return {name: "My workspace", email: "", expenses: [], budgets: [], rules: []};
}
