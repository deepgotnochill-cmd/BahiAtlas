// Run against an isolated test deployment. This creates two unique test accounts.
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
const origin=process.env.TEST_ORIGIN??"http://localhost:3000";
const password=randomUUID()+"-aB";
async function user(){
 const email=randomUUID()+"@example.test";
 const cookieJar=new Map();
 async function call(path,method="GET",body,form=false){
   const response=await fetch(origin+path,{method,redirect:"manual",headers:{origin,Cookie:[...cookieJar].map(([k,v])=>k+"="+v).join("; "),...(body&&{"Content-Type":form?"application/x-www-form-urlencoded":"application/json"})},body:body?(form?new URLSearchParams(body):JSON.stringify(body)):undefined});
   for(const item of response.headers.getSetCookie()){const pair=item.split(";")[0],i=pair.indexOf("=");cookieJar.set(pair.slice(0,i),pair.slice(i+1));}
   return response;
 }
 assert.equal((await call("/api/register","POST",{name:"Test visitor",email,password})).status,200);
 const {csrfToken}=await (await call("/api/auth/csrf")).json();
 const login=await call("/api/auth/callback/credentials","POST",{csrfToken,email,password,callbackUrl:origin+"/dashboard",json:"true"},true);
 assert.ok([200,302].includes(login.status));
 assert.equal((await call("/api/ledger")).status,200);
 return {read:async()=>await (await call("/api/ledger")).json(),write:m=>call("/api/ledger","POST",m)};
}
assert.equal((await fetch(origin+"/api/ledger")).status,401);
const a=await user(),b=await user();
const data={title:"Metro",amount:4050,category:"Transport",date:"2026-11-01",payment:"UPI",note:"Return journey",location:"Delhi"};
assert.equal((await a.write({kind:"expense",data})).status,200);
const {expenses}=await a.read();assert.equal(expenses.length,1);assert.equal((await b.read()).expenses.length,0);
assert.equal((await b.write({kind:"deleteExpense",id:expenses[0].id})).status,404);
assert.equal((await a.write({kind:"expense",id:expenses[0].id,data:{...data,amount:5000}})).status,200);
assert.equal((await a.read()).expenses[0].amount,5000);
assert.equal((await a.write({kind:"budget",data:{month:"2026-11",category:"Transport",amount:10000}})).status,200);
assert.equal((await a.read()).budgets.length,1);
const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
assert.equal((await a.write({kind:"rule",data:{title:"Auto recharge",amount:29900,category:"Bills",payment:"UPI",nextDate:today,cadence:"Monthly"}})).status,200);
await Promise.all([a.read(),a.read()]);assert.equal((await a.read()).expenses.filter(e=>e.title==="Auto recharge").length,1);
assert.equal((await a.write({kind:"deleteExpense",id:expenses[0].id})).status,200);assert.equal((await a.read()).expenses.length,1);
console.log("Account creation, login, private ledger, ownership checks, CRUD, budgets and recurring idempotence passed.");