import {today,emptyLedger,report,amountInPaise,purchaseDecision,money,monthName,type Ledger} from "./finance";
import {mountMonthbook} from "./monthbook-view";
import {showGauge} from "./decision-view";

export function selectEdition(root:HTMLElement,full:boolean) {
    root.dataset.full=String(full);
    root.querySelectorAll<HTMLElement>(".edition-copy article").forEach((a,i)=>a.hidden=i!==Number(full));
    root.querySelector<HTMLElement>("[data-flow-title]")!.textContent=(full?"Full-Stack":"Browser")+" Edition · follow a transaction";
    root.querySelectorAll<HTMLDetailsElement>("[data-layer]").forEach((el,i)=>{
        el.hidden=i!==0 && (full?i>4:i<5);
        el.open=false;
    });
}

function previewRows(host: HTMLElement, rows: string[][]) {
    host.replaceChildren(...rows.map(([name, value]) => {
        const row = document.createElement("div");
        const term = document.createElement("dt");
        const amount = document.createElement("dd");
        term.textContent = name;
        amount.textContent = value;
        row.append(term, amount);
        return row;
    }));
}

export function mountCover(root: HTMLElement, signal?: AbortSignal) {
    const find = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
    const book = find("[data-book]");
    const balance = find<HTMLInputElement>("[data-balance]");
    const price = find<HTMLInputElement>("[data-price]");
    const include = find<HTMLInputElement>("[data-load]");
    const output = find("output");
    const dial = find(".dial");
    const daily = find("[data-figure=daily]");
    const key = "expenseiq.ledger.v2:" + new URL(include.dataset.path!, location.href).pathname;
    let date = today();
    let summary: ReturnType<typeof report>;

    function calculate() {
        if (date !== today()) return refresh();
        try {
            // A user-entered balance is already net of recorded payments.
            const plan = balance.value.trim()
                ? {...summary, budget: amountInPaise(balance.value), total: 0}
                : summary;
            const decision = purchaseDecision(plan, price.value);
            showGauge(dial, decision);
            daily.textContent = decision ? money(decision.daily) : "—";
            output.textContent = !decision ? "Enter your balance before bills."
                : decision.free < 0 ? money(-decision.free) + " short after bills"
                : money(decision.daily) + " per day · " + money(summary.plan!.reserved) + " reserved this month";
        } catch (err) {
            showGauge(dial, null);
            daily.textContent = "—";
            output.textContent = (err as Error).message;
        }
    }

    function refresh(): void {
        date = today();
        const period = date.slice(0,7);
        book.toggleAttribute("data-spending", include.checked);
        let ledger = emptyLedger();
        let failed = false;
        try {
            if (include.checked) {
                const saved = JSON.parse(localStorage.getItem(key) || "null");
                if (saved) {
                    const data: Ledger = saved.ledger;
                    if (saved.version !== 1 || ![data.expenses, data.rules, data.budgets].every(Array.isArray)) {
                        throw new Error("Invalid browser ledger");
                    }
                    ledger = data;
                }
            }
            summary = report(ledger, period, date);
            mountMonthbook(book, ledger, period, date);
        } catch {
            failed = true;
            book.removeAttribute("data-spending");
            include.checked = false;
            ledger = emptyLedger();
            summary = report(ledger, period, date);
            mountMonthbook(book, ledger, period, date);
        }
        find("[data-figure=days]").textContent = String(summary.plan!.days);
        find("[data-figure=total]").textContent = money(summary.total);
        find("[data-figure=reserved]").textContent = money(summary.plan!.reserved);
        find("[data-month]").textContent = monthName(period);
        const groups = summary.groups.slice(0,3).map(g => [g.name, money(g.value)]);
        previewRows(find("[data-preview=groups]"), groups.length ? groups : [
            [include.checked ? "No recorded expenses" : "Select browser data on the slip", "—"]
        ]);
        previewRows(find("[data-preview=budget]"), [
            ["Monthly limit", summary.budget ? money(summary.budget) : "Unset"],
            ["Recorded", money(summary.total)],
            ["Reserved", money(summary.plan!.reserved)]
        ]);
        calculate();
        if (failed) output.textContent = "Browser ledger unavailable. You can still enter an amount.";
    }

    balance.addEventListener("input", calculate, {signal});
    price.addEventListener("input", calculate, {signal});
    include.addEventListener("change", refresh, {signal});
    window.addEventListener("storage", event => {
        if (include.checked && (!event.key || event.key === key)) refresh();
    }, {signal});
    window.addEventListener("pageshow", refresh, {signal});
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && today() !== date) refresh();
    }, {signal});
    refresh();
    return refresh;
}
