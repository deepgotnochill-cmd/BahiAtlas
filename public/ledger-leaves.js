/* The pocket calendar and scratch calculation belong only to the landing cover. */
class LedgerLeaves extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata", year: "numeric", month: "numeric", day: "numeric"
    }).formatToParts(new Date());
    const field = key => Number(parts.find(part => part.type === key).value);
    const month = field("month"), day = field("day"), year = field("year");
    const first = new Date(Date.UTC(year, month - 1, 1));
    const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
    this.querySelector("[data-calendar-month]").textContent = first.toLocaleDateString("en-IN", {
      year: "numeric", month: "long", timeZone: "UTC"
    });
    const grid = this.querySelector("[data-calendar-grid]");
    for (const name of ["M", "T", "W", "T", "F", "S", "S"]) {
      const label = document.createElement("b");
      label.textContent = name;
      grid.append(label);
    }
    for (let i = 1; i <= count; i++) {
      const cell = document.createElement("span");
      cell.textContent = i;
      if (i === 1) cell.style.gridColumnStart = (first.getUTCDay() + 6) % 7 + 1;
      if (i === day) cell.setAttribute("aria-current", "date");
      grid.append(cell);
    }
    const amount = this.querySelector("[data-amount]");
    const output = this.querySelector("output");
    const days = count - day + 1;
    this.querySelector("[data-days]").textContent = days === 1 ? "1 day" : days + " days";
    const currency = new Intl.NumberFormat("en-IN", {style:"currency", currency:"INR", maximumFractionDigits:2});
    amount.addEventListener("input", () => {
      const value = amount.value.trim();
      if (!value) { output.textContent = "—"; return; }
      if (!/^\d{1,8}(\.\d{1,2})?$/.test(value)) { output.textContent = "Use up to 8 digits and 2 decimals"; return; }
      const [whole, fraction = ""] = value.split(".");
      const paise = Number(whole) * 100 + Number(fraction.padEnd(2,"0"));
      output.textContent = currency.format(Math.floor(paise / days) / 100);
    });
    this.classList.add("ready");
  }
}
if (!customElements.get("ledger-leaves")) customElements.define("ledger-leaves", LedgerLeaves);
