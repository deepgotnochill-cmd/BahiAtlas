export const categories = ["Food", "Transport", "Rent/PG", "College", "Shopping", "Bills", "Subscriptions", "Health", "Entertainment", "Travel", "Family", "Miscellaneous"] as const;
export const payments = ["UPI", "Cash", "Debit card", "Credit card", "Bank transfer"] as const;
export const colors = ["#edb963", "#8bb5ed", "#e28c80", "#9ed1bf", "#bf9ae2", "#e5a96d", "#97a1e8", "#e5a3c3", "#60b9c6", "#d6ce83", "#c49f91", "#a7acbd"];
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
    occurrence?: string | null;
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
export function pluralize(count: number, singular: string, plural = singular + "s") {
    return count === 1 ? singular : plural;
}

export function transactionCount(count: number) {
    return count + " " + pluralize(count, "transaction");
}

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
export function report(ledger: Ledger, month: string, asOf = today(), recorded?: ReadonlySet<string>) {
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
    const calendar = month === asOf.slice(0, 7) ? monthbook(ledger, month, asOf, recorded) : null;
    const elapsed = Number(asOf.slice(-2));
    const plan = calendar ? {days: calendar.days.length - elapsed + 1, reserved: calendar.scheduled} : null;
    const bills = calendar?.days.flatMap(day => day.bills.map(rule => ({
        date: day.date, title: rule.title, amount: rule.amount
    }))) ?? [];
    // Older browser ledgers used a note before occurrence IDs were available.
    const ordinary = sum(rows.filter(e => e.date <= asOf && !e.occurrence &&
        !(e.occurrence === undefined && e.note === "Recurring payment")));
    const paceCost = plan ? Math.round(ordinary * (plan.days - 1) / elapsed) : 0;
    return { plan, bills, ordinary, elapsed, paceCost, rows, total, budget, groups, comparison, estimated, trend, weeks, todaySpend: sum(all.filter(r => r.date === asOf)), weekSpend: sum(all.filter(r => r.date >= offsetDay(asOf, -6) && r.date <= asOf)) };
}
function allowance(available: number, days: number) {
    return Math.max(0, Math.floor(available / days));
}

// Retain the compact preview contract for consumers of the original helper.
export function previewPurchase(available: number, days: number, input: string) {
    try {
        const left = available - (input.trim() && !/^0+([.]0{1,2})?$/.test(input.trim()) ? amountInPaise(input) : 0);
        return left < 0 ? money(-left) + " over budget" : money(allowance(left, days)) + " per day";
    } catch { return "Enter a positive rupee amount with up to two decimal places."; }
}

export function purchaseDecision(r: ReturnType<typeof report>, input: string) {
    if (!r.plan || !r.budget) return null;
    const purchase = input.trim() ? amountInPaise(input) : 0;
    const remaining = r.budget - r.total - purchase;
    const free = remaining - r.plan.reserved;
    const projected = free - r.paceCost;
    const ceiling = Math.max(0, projected + purchase);
    return {
        purchase, remaining, free, projected,
        daily: allowance(free, r.plan.days),
        before: allowance(free + purchase, r.plan.days),
        // A lower price can preserve the observed pace or retain half the cushion.
        alternatives: [...new Set([ceiling, Math.floor(ceiling / 2)])]
            .filter(value => value > 0 && value < purchase)
    };
}

export function csv(rows: Expense[]) {
    const cell = (input: string) => { const text = /^[\s]*[=+@-]|^[\t\r\n]/.test(input) ? "'" + input : input; return '"' + text.replace(/"/g, '""') + '"'; };
    return "\uFEFF" + [["Date", "Title", "Amount (INR)", "Category", "Payment method", "Note", "Location"], ...rows.map(r => [r.date, r.title, (r.amount / 100).toFixed(2), r.category, r.payment, r.note, r.location])].map(row => row.map(cell).join(",")).join("\r\n");
}
export function emptyLedger(): Ledger {
    return {name: "My workspace", email: "", expenses: [], budgets: [], rules: []};
}

// Build a read-only calendar. Scheduled occurrences never become transactions here.
export function monthbook(ledger: Ledger, month: string, asOf = today(), recorded?: ReadonlySet<string>) {
    const start = month + "-01", end = offsetDay(monthOffset(month, 1) + "-01", -1);
    const days = Array.from({length: Number(end.slice(8))}, (_, i) => ({
        date: month + "-" + String(i + 1).padStart(2, "0"), spent: 0, due: 0,
        entries: [] as Expense[], bills: [] as Rule[],
    }));
    for (const e of ledger.expenses) {
        if (e.date.slice(0,7) !== month) continue;
        const day = days[Number(e.date.slice(8)) - 1];
        if (day?.date === e.date) { day.spent += e.amount; day.entries.push(e); }
    }
    const posted = new Set(ledger.expenses.map(e => e.occurrence).filter(Boolean));
    recorded?.forEach(key=>posted.add(key));
    for (const rule of ledger.rules) {
        if (!validDay(rule.nextDate) || rule.nextDate > end || end <= asOf) continue;
        let due = rule.nextDate;
        const first = start > asOf ? start : offsetDay(asOf, 1);
        if (due < first && rule.cadence === "Weekly") {
            const gap = (Date.parse(first) - Date.parse(due)) / 86400000;
            due = offsetDay(due, 7 * Math.ceil(gap / 7));
        } else if (due.slice(0,7) < first.slice(0,7)) {
            const last = Number(offsetDay(monthOffset(first.slice(0,7),1)+"-01",-1).slice(8));
            due = first.slice(0,7) + "-" + String(Math.min(rule.anchor,last)).padStart(2,"0");
        }
        for (; due <= end; due = nextOccurrence(due, rule.cadence, rule.anchor)) {
            if (due < first || posted.has(rule.id + ":" + due)) continue;
            const day = days[Number(due.slice(8))-1];
            day.due += rule.amount; day.bills.push(rule);
        }
    }
    const previous = monthOffset(month,-1);
    const lastPrev = Number(offsetDay(start,-1).slice(8));
    const currentMonth = asOf.slice(0,7), current = month === currentMonth;
    const cutoff = current ? Math.min(Number(asOf.slice(8)), lastPrev) : 31;
    const comparable = ledger.expenses.filter(e =>
        (e.date.slice(0,7) === month || e.date.slice(0,7) === previous) && Number(e.date.slice(8)) <= cutoff);
    const differences = categories.map(category => {
        let before = 0, after = 0;
        for (const e of comparable) if(e.category===category){
            if(e.date.slice(0,7)===month)after+=e.amount;else before+=e.amount;
        }
        return {category,before,after,change:after-before};
    }).filter(d=>d.before || d.after).sort((a,b)=>Math.abs(b.change)-Math.abs(a.change));
    const comparablePeriods = month <= currentMonth && [previous,month].every(m=>comparable.some(e=>e.date.slice(0,7)===m));
    return {days, previous, cutoff, current, comparablePeriods, differences,
        delta:differences.reduce((v,d)=>v+d.change,0),
        lead:(new Date(start+"T12:00:00Z").getUTCDay()+6)%7,
        peak:Math.max(0,...days.map(d=>d.spent)), scheduled:days.reduce((v,d)=>v+d.due,0)};
}

/** Tomorrow through day seven, independent of the selected reporting month. */
export function billRadar(ledger: Ledger, asOf = today(), recorded?: ReadonlySet<string>) {
    const months = new Map<string, ReturnType<typeof monthbook>>();
    return Array.from({length: 7}, (_, i) => {
        const date = offsetDay(asOf, i + 1);
        const month = date.slice(0, 7);
        if (!months.has(month)) months.set(month, monthbook(ledger, month, asOf, recorded));
        const {due, bills} = months.get(month)!.days[Number(date.slice(8)) - 1];
        return {date, due, bills};
    });
}
