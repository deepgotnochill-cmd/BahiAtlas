import test from "node:test";
import assert from "node:assert/strict";
import {billRadar, emptyLedger, monthbook, report, purchaseDecision} from "../lib/finance.ts";
import {landing} from "../scripts/render-cover.mjs";

test("seven upcoming days clamp the 31st, skip posted occurrences and preserve the ledger",()=>{
 for (const year of ["2024","2025"]){
    const last=year==="2024"?"29":"28";
    const ledger=emptyLedger();
    ledger.rules.push({id:"rent",nextDate:year+"-01-31",anchor:31,cadence:"Monthly",amount:12001});
    const original=structuredClone(ledger);
    const days=billRadar(ledger,year+"-02-24");
    assert.equal(days.length,7);
    assert.equal(days.filter(d=>d.due)[0].date,year+"-02-"+last);
    assert.equal(days.reduce((n,d)=>n+d.due,0),12001);
    assert.deepEqual(ledger,original);
    assert.ok(billRadar(ledger,year+"-02-24",new Set(["rent:"+year+"-02-"+last])).every(d=>!d.due));
 }
});
test("radar crosses years but the current allowance only reserves this month",()=>{
 const ledger=emptyLedger();
 ledger.rules.push({id:"w",nextDate:"2026-12-27",anchor:27,cadence:"Weekly",amount:1234});
 ledger.budgets.push({month:"2026-12",category:"Overall",amount:10003});
 const r=report(ledger,"2026-12","2026-12-27");
 assert.equal(r.plan.reserved,0);
 assert.equal(billRadar(ledger,"2026-12-27")[6].due,1234);
 assert.equal(purchaseDecision(r,"10.01").daily,1800);
 assert.deepEqual(ledger.expenses,[]);
});
test("diff sorts by magnitude and excludes late entries only in an elapsed comparison",()=>{
 const ledger=emptyLedger();
 ledger.expenses=[["Food",500,1],["Health",700,1],["College",800,2],["Bills",2000,2],["Travel",3000,2]].map(([category,amount,m])=>({category,amount,date:"2026-0"+m+(category==="Travel"?"-25":"-01")}));
 const top=date=>monthbook(ledger,"2026-02",date).differences.slice(0,3).map(x=>x.change);
 assert.deepEqual(top("2026-02-15"),[2000,800,-700]);
 assert.deepEqual(top("2026-03-01"),[3000,2000,800]);
});
test("both covers expose eight sections, a footer and an empty slip",()=>{
 for(const local of [false,true]){
    const html=landing("#dashboard",local);
    assert.equal(html.match(/class="leaf wrap"/g)?.length,8);
    assert.match(html,/<footer/);
    assert.equal(html.match(/data-figure=/g)?.length,4);
    assert.equal(html.match(/class="dock".*?<\/nav>/s)?.[0].match(/<a /g)?.length,5);
    assert.match(html,/id="faq"/);
    assert.match(html,/<header[^>]*>.*<nav/s);
    assert.match(html,/data-balance/);
    assert.doesNotMatch(html,/<input[^>]*data-(balance|price)[^>]*value=/);
    assert.equal(html.includes('href="/signup"'),!local);
    assert.equal(html.match(/aria-pressed="true"/g)?.length,1);
 }
});
