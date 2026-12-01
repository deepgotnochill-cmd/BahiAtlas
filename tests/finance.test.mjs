import test from "node:test";
import assert from "node:assert/strict";
import {previewPurchase,amountInPaise,validDay,money,nextOccurrence,report,csv,emptyLedger} from "../lib/finance.ts";
const base={name:"Test",email:"",expenses:[],budgets:[],rules:[]};
function purchase(id,date,amount,category="Food"){return {id,title:id,amount,date,category,payment:"UPI",note:"",location:"Delhi"};}
test("money parsing preserves individual paise and rejects malformed inputs",()=>{
 for(const [input,out] of [["0.05",5],["75.5",7550],[" 40 ",4000],["21474836.47",2147483647]])assert.equal(amountInPaise(input),out);
 for(const input of ["0","-1","0.001","1e2","","1,234","21474836.48"])assert.throws(()=>amountInPaise(input));
 assert.equal(money(7550),"₹75.50");
});
test("calendar rejects rollover dates",()=>{assert.equal(validDay("2025-02-29"),false);assert.equal(validDay("2024-02-29"),true);assert.equal(validDay("2026-04-31"),false);});
test("month-end schedules keep original payment day after a short month",()=>{assert.equal(nextOccurrence("2026-01-31","Monthly",31),"2026-02-28");assert.equal(nextOccurrence("2026-02-28","Monthly",31),"2026-03-31");assert.equal(nextOccurrence("2026-12-30","Weekly",30),"2027-01-06");});
test("monthly totals, category limits and trend include only selected month and year",()=>{
 const ledger={...base,expenses:[purchase("a","2026-11-01",4000,"Transport"),purchase("b","2026-11-12",7550),purchase("c","2026-12-01",3000),purchase("d","2025-11-01",10)],budgets:[{id:"1",category:"Overall",month:"2026-11",amount:10000},{id:"2",category:"Food",month:"2026-11",amount:8000}]};
 const r=report(ledger,"2026-11","2026-11-12");assert.equal(r.total,11550);assert.equal(r.comparison[0].actual-r.comparison[0].limit,1550);assert.equal(r.groups[0].name,"Food");assert.equal(r.weekSpend,7550);assert.equal(r.todaySpend,7550);assert.equal(r.estimated,28875);assert.equal(r.weeks[1].value,7550);assert.equal(r.trend.at(-1).value,11550);
});
test("forecasts handle future, past, and empty months",()=>{const ledger={...base,expenses:[purchase("a","2026-10-02",4100)]};assert.equal(report(ledger,"2026-10","2026-11-01").estimated,4100);assert.equal(report(ledger,"2026-12","2026-11-01").estimated,0);assert.equal(report(base,"2026-02","2026-02-12").total,0);});
test("CSV quotes commas, notes and linebreaks and neutralizes spreadsheet formulas",()=>{const e={...purchase("a","2026-11-01",7550),title:"  =SUM(1,2)",note:'two, "notes"\nand tea'};const out=csv([e]);assert.ok(out.includes(`"'  =SUM(1,2)"`));assert.ok(out.includes('"75.50"'));assert.ok(out.includes('"two, ""notes""\nand tea"'));});
test("new ledgers are independent and contain no financial records",()=>{
 const first=emptyLedger(), second=emptyLedger();
 first.expenses.push(purchase("first","2026-10-01",1));
 assert.deepEqual(second.expenses,[]); assert.deepEqual(second.budgets,[]);assert.deepEqual(second.rules,[]);
 const r=report(second,"2026-10","2026-10-31");
 assert.equal(r.total,0);assert.equal(r.rows.length,0);assert.equal(r.groups.length,0);
});
test("rehearsal reserves only upcoming installments in the selected current month",()=>{
 const rule=(nextDate,cadence,amount)=>({nextDate,cadence,amount,anchor:Number(nextDate.slice(-2))});
 const ledger={...base,rules:[rule("2028-02-16","Weekly",120),rule("2028-02-29","Monthly",360),rule("2028-03-01","Weekly",99)]};
 assert.deepEqual(report(ledger,"2028-02","2028-02-15").plan,{days:15,reserved:600});
 assert.deepEqual(report(ledger,"2028-02","2028-02-29").plan,{days:1,reserved:0});
 assert.equal(report(ledger,"2028-01","2028-02-15").plan,null);
});
test("rehearsal handles rupees, rounding, overspend, zero, and invalid input",()=>{
 assert.equal(previewPurchase(10000,3,""),money(3333)+" per day");
 assert.equal(previewPurchase(10000,3,"0.00"),money(3333)+" per day");
 assert.equal(previewPurchase(10000,3,"39.97"),money(2001)+" per day");
 assert.equal(previewPurchase(100,1,"1.01"),money(1)+" over budget");
 assert.equal(previewPurchase(-100,1,""),money(100)+" over budget");
 assert.match(previewPurchase(100,1,"2e2"),/Enter a positive/);
});
