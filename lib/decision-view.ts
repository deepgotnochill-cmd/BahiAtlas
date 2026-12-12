import { pluralize, money, purchaseDecision, type report } from "./finance";

export function mountDecision(host: HTMLElement, r: ReturnType<typeof report>, setBudget: () => void) {
    if (!r.plan) return;
    const {days, reserved} = r.plan;
    host.innerHTML = `<section class="panel rehearsal" aria-label="Purchase planner">
      <div class="decision-intro">
        <div class="eyebrow">Monthly plan · ${days === 1 ? "Last day" : days + " days including today"}</div>
        <h2>Before I spend</h2>
        ${r.budget ? `<label>Possible purchase (₹)
          <input id="trial-amount" inputmode="decimal" autocomplete="off" placeholder="0.00" aria-describedby="trial-note trial-error">
        </label><small id="trial-note">Preview only. Nothing is recorded.</small>
        <span id="trial-error" role="alert"></span>` :
        '<p>Set an overall budget for this month to compare purchase amounts.</p><button type="button" class="btn secondary">Set monthly budget</button>'}
      </div>
      <div class="decision-plan">
        ${r.bills.length ? `<details><summary>${money(reserved)} reserved · ${r.bills.length} upcoming ${pluralize(r.bills.length, "payment")}</summary><ul></ul></details>`
            : '<small>No more scheduled bills this month.</small>'}
        <div class="decision-results" aria-live="polite" aria-atomic="true">
          <div class="dial"></div><div class="decision-values"></div>
          <div class="decision-track" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="decision-key"><span>Recorded</span><span>Bills</span><span>Purchase</span></div>
          <p></p>
        </div>
        <div class="decision-options"></div>
        <details class="decision-math"><summary>How the estimate works</summary>
          <p>${money(r.budget)} budget less ${money(r.total)} recorded this month, including future entries, and your purchase. We reserve ${money(reserved)} for bills and divide what’s left by ${days} for a daily limit, rounded down to the paise.</p>
          <p>${days === 1 ? "Today is the last day. No future spending is assumed." :
            `We estimate ${money(r.paceCost)} more spending over the next ${days-1} day${days===2?"":"s"}, based on ${money(r.ordinary)} in non-recurring expenses over ${r.elapsed} day${r.elapsed===1?"":"s"} so far. Today counts as a full day.`} Break-even uses the estimated surplus before this purchase. The smaller option keeps at least half of that surplus. Estimates can change.</p>
        </details>
      </div></section>`;
    for (const bill of r.bills) {
        const li = document.createElement("li");
        li.textContent = new Date(bill.date+"T12:00Z").toLocaleDateString("en-IN", {day:"numeric",month:"short",timeZone:"UTC"})
            + " · " + bill.title + " · " + money(bill.amount);
        host.querySelector("ul")!.append(li);
    }
    const results = host.querySelector<HTMLElement>(".decision-results")!;
    const options = host.querySelector<HTMLElement>(".decision-options")!;
    if (!r.budget) {
        const dial = results.querySelector<HTMLElement>(".dial")!;
        results.replaceChildren(dial);
        showGauge(dial,null);
        dial.querySelector("span")!.textContent = "Set a budget first";
        host.querySelector(".decision-math")!.remove();
        host.querySelector("button")!.onclick = setBudget;
        return;
    }
    const input = host.querySelector<HTMLInputElement>("input")!;
    const error = host.querySelector<HTMLElement>("#trial-error")!;
    const values = host.querySelector<HTMLElement>(".decision-values")!;
    const bars = results.querySelectorAll("i");
    function update() {
        options.replaceChildren();
        let d;
        try { d = purchaseDecision(r, input.value)!; }
        catch (e) {
            results.hidden = true;
            input.setAttribute("aria-invalid", "true");
            error.textContent = (e as Error).message;
            return;
        }
        error.textContent = "";
        input.removeAttribute("aria-invalid");
        results.hidden = false;
        const metric = (name: string, value: number, note: string) =>
            `<div>${name}<strong class="${value < 0 ? "negative" : ""}">${money(value)}</strong><small>${note}</small></div>`;
        showGauge(results.querySelector<HTMLElement>(".dial")!,d);
        values.innerHTML = metric("Budget left", d.remaining, money(d.free) + " after bills")
            + metric("Per day", d.daily, "Previously " + money(d.before))
            + metric("Month-end estimate", d.projected, d.projected < 0 ? "Deficit" : d.projected ? "Surplus" : "Break-even");
        const scale = Math.max(r.budget, r.total + reserved + d.purchase);
        [r.total, reserved, d.purchase].forEach((v,i) => bars[i].style.width = v / scale * 100 + "%");
        results.querySelector("p")!.textContent = d.free < 0
            ? money(-d.free) + " short after bills. " + (d.free + d.purchase < 0 ? "The plan is already over budget." : "Reduce the purchase or wait.")
            : d.projected < 0 ? "At your current pace, cut other spending by " + money(-d.projected) + " this month to break even."
            : !r.ordinary && days > 1 ? "No everyday spending recorded yet. The estimate covers only known costs and your preview."
            : d.purchase ? "This leaves " + money(d.projected) + " after bills and estimated spending."
            : "Enter a price to compare it with your current plan.";
        for (const amount of d.alternatives) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "btn secondary sm";
            button.textContent = "Try " + money(amount) + (amount === d.projected + d.purchase ? " · break even" : " · keep half the cushion");
            button.onclick = () => {
                input.value = (amount / 100).toFixed(2);
                input.focus();
                update();
            };
            options.append(button);
        }
    }
    input.oninput = update;
    update();
}

type DecisionResult = NonNullable<ReturnType<typeof purchaseDecision>>;
export function showGauge(host: HTMLElement, d: DecisionResult | null) {
    if (!host.childElementCount) host.innerHTML = '<svg viewBox="0 0 100 90" aria-hidden="true"><path d="M19 78 A41 41 0 1 1 81 78"/><path pathLength="100" stroke-dasharray="100" d="M19 78 A41 41 0 1 1 81 78"/></svg><div>Safe to spend today<strong aria-hidden="true"></strong><span class="visually-hidden"></span></div>';
    const arc = host.querySelectorAll("path")[1];
    const ratio = d && d.before ? Math.min(1,d.daily/d.before) : 0;
    const deficit = d && (d.free < 0 || d.projected < 0);
    arc.style.strokeDashoffset = String(deficit ? 0 : 100 - ratio*100);
    arc.style.stroke = deficit ? "var(--rust)" : ratio < .4 ? "#886116" : "var(--surface)";
    const label = host.querySelector("strong")!;
    const start = Number(host.dataset.current || 0);
    cancelAnimationFrame(Number(host.dataset.frame));
    host.querySelector("span")!.textContent = d ? money(d.daily) : "Enter a balance";
    if (!d) { label.textContent = "—"; host.dataset.current="0"; return; }
    const target = d.daily, then = performance.now();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    function tick(now: number) {
        const t = reduce.matches ? 1 : Math.min(1, Math.max(0,(now-then)/320));
        const amount = Math.round(target + (start-target)*(1-t)**3);
        label.textContent = money(amount);
        host.dataset.current = String(amount);
        if (t < 1) host.dataset.frame = String(requestAnimationFrame(tick));
    }
    tick(then);
}
