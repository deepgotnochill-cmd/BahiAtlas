import test from "node:test";
import assert from "node:assert/strict";
import {monthbook,purchaseDecision,previewPurchase,amountInPaise,validDay,money,nextOccurrence,report,csv,emptyLedger} from "../lib/finance.ts";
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

test("pocket calendar keeps scheduled and recorded amounts separate and preserves its input",()=>{
 const rules=[{title:"Metro",nextDate:"2026-12-06",cadence:"Weekly",anchor:6,amount:1250},
              {title:"Rent",nextDate:"2026-12-31",cadence:"Monthly",anchor:31,amount:10500}];
 const ledger={...base,expenses:[purchase("Lunch","2026-12-06",4025)],rules},original=JSON.stringify(ledger);
 const b=monthbook(ledger,"2026-12","2026-12-05");
 assert.equal(b.days.length,31);assert.equal(b.lead,1);assert.equal(b.days[5].spent,4025);
 assert.equal(b.days[5].due,1250);assert.equal(b.days[5].entries.length,1);assert.equal(b.scheduled,15500);
 assert.equal(JSON.stringify(ledger),original);assert.equal(b.peak,4025);
});
test("calendar jumps to distant weekly and month-end payments, including leap years",()=>{
 const ledger={...base,rules:[{nextDate:"2027-12-31",cadence:"Monthly",anchor:31,amount:100},
 {nextDate:"2028-01-31",cadence:"Weekly",anchor:31,amount:10}]};
 const b=monthbook(ledger,"2028-02","2027-12-30");assert.equal(b.days.length,29);
 assert.equal(b.days[28].due,100);assert.equal(b.days[6].due,10);assert.equal(b.scheduled,140);
 assert.equal(monthbook(ledger,"2027-12","2028-01-01").scheduled,0);
});
test("current comparison uses equal elapsed windows and requires records on both sides",()=>{
 const ledger={...base,expenses:[purchase("A","2026-02-05",100),purchase("B","2026-03-04",400),
 purchase("C","2026-03-30",500),purchase("D","2026-02-25",900,"Transport")]};
 let b=monthbook(ledger,"2026-03","2026-03-05");assert.equal(b.delta,300);assert.equal(b.cutoff,5);assert.ok(b.comparablePeriods);
 b=monthbook(ledger,"2026-03","2026-03-31");assert.equal(b.cutoff,28);assert.equal(b.delta,-600);assert.equal(b.differences[0].category,"Transport");
 b=monthbook(ledger,"2026-03","2026-04-01");assert.equal(b.delta,-100);
 assert.equal(monthbook(base,"2026-03","2026-03-05").comparablePeriods,false);
 assert.equal(monthbook(ledger,"2026-03","2026-02-10").comparablePeriods,false);
});

const april = { ...base, budgets: [{month:"2026-04",category:"Overall",amount:10000}] };
const current = ledger => report(ledger,"2026-04","2026-04-15");
test("decision separates posted, future and ordinary costs and never writes",()=>{
 const ledger={...april,expenses:[
   purchase("food","2026-04-10",1500),
   {...purchase("rent","2026-04-01",2000),occurrence:"r:2026-04-01"},
   purchase("future","2026-04-22",500)
 ],rules:[{id:"w",title:"Bus",amount:500,nextDate:"2026-04-20",cadence:"Weekly",anchor:20}]};
 const snapshot=structuredClone(ledger);
 const r=current(ledger);
 assert.deepEqual(r.bills.map(b=>b.date),["2026-04-20","2026-04-27"]);
 assert.equal(r.paceCost,1500);
 assert.deepEqual(purchaseDecision(r,"40.01"),{
   purchase:4001,remaining:1999,free:999,projected:-501,daily:62,before:312,alternatives:[3500,1750]
 });
 assert.equal(purchaseDecision(r,"35").projected,0);
 assert.deepEqual(ledger,snapshot);
});
test("identical occurrence keys are reserved once and legacy payments do not inflate pace",()=>{
 const ledger={...april,expenses:[
   {...purchase("old","2026-04-02",1200),note:"Recurring payment"},
   {...purchase("paid","2026-04-20",2500),occurrence:"a:2026-04-20"}
 ],rules:["a","b"].map(id=>({id,title:"Bills",amount:2500,nextDate:"2026-04-20",cadence:"Monthly",anchor:20}))};
 const r=current(ledger);
 assert.equal(r.plan.reserved,2500);
 assert.equal(r.paceCost,0);
 assert.equal(purchaseDecision(r,"").projected,3800);
});
test("decision rejects invalid prices and requires a current overall budget",()=>{
 assert.equal(purchaseDecision(current(base),"1"),null);
 assert.equal(purchaseDecision(report(april,"2026-04","2026-05-01"),"1"),null);
 for(const input of ["0","-2","1e3","1.001","21474836.48"])assert.throws(()=>purchaseDecision(current(april),input));
});
test("month-end uses today only and never suggests spending through a deficit",()=>{
 const r=report({...april,expenses:[purchase("a","2026-04-30",10001)]},"2026-04","2026-04-30");
 assert.deepEqual(purchaseDecision(r,"0.01"),{purchase:1,remaining:-2,free:-2,projected:-2,before:0,daily:0,alternatives:[]});
});
test("daily limits and suggested prices respect paise boundaries throughout leap February",()=>{
 for(let day=1;day<=29;day++){
   const r=report({...base,budgets:[{month:"2028-02",category:"Overall",amount:10001}],expenses:[purchase("x","2028-02-01",101)]},"2028-02","2028-02-"+String(day).padStart(2,"0"));
   for(const price of ["0.01","25.36","98.99","100.02"]){
     const d=purchaseDecision(r,price);
     assert.ok(d.daily*r.plan.days<=Math.max(0,d.free));
     assert.equal(d.projected+d.purchase,purchaseDecision(r,"").projected);
     for(const v of d.alternatives)assert.ok(v>0 && v<d.purchase && d.projected+d.purchase-v>=0);
   }
 }
});
