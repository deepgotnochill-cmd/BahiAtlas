import {mountCommands} from "./commands.js";
import {mountDecision} from "./decision.js";
import {mountMonthbook} from "./monthbook.js";
import {pluralize,transactionCount,emptyLedger,today,report,money,monthName,categories,payments,sections,paths,csv,amountInPaise,nextOccurrence,validDay} from "./finance.js";
const root=document.querySelector("#app"), dialog=document.querySelector("#editor");
const key="expenseiq.ledger.v2:"+location.pathname, now=today();
let data,storageUsable=true;
try{const saved=JSON.parse(localStorage.getItem(key)||"null");data=saved?.version===1?saved.ledger:emptyLedger();}catch{data=emptyLedger();storageUsable=false;}
let month=now.slice(0,7),query="",category="All",message="";
const escape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const options=(a,v)=>a.map(x=>'<option'+(x===v?' selected':'')+'>'+escape(x)+'</option>').join("");
const icons=["M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z","M3 5h18v4H3zM3 13h18M3 18h18","M4 20V10m6 10V4m6 16v-8m5 8H2","M2 5h20v14H2zM8 12h.1m8 0h.1m-6 0a2 2 0 104 0 2 2 0 10-4 0","M3 10a8 8 0 0114-5l3 2M20 2v5h-5M21 14a8 8 0 01-14 5l-3-2M4 22v-5h5","M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0"];
const ico=i=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[i]+'"/></svg>';
const section=()=>paths.includes("/"+location.hash.slice(1))?location.hash.slice(1):"dashboard";
const btn=(label,action,variant="secondary",attrs="")=>'<button type="button" class="btn '+variant+' sm" data-act="'+action+'" '+attrs+'>'+label+'</button>';
function store(){try{localStorage.setItem(key,JSON.stringify({version:1,ledger:data}));}catch{storageUsable=false;}}
function settle(){for(const r of data.rules){while(r.nextDate<=now){const date=r.nextDate;data.expenses.push({id:crypto.randomUUID(),title:r.title,amount:r.amount,category:r.category,date,payment:r.payment,occurrence:r.id+":"+date,note:"Recurring payment",location:""});r.nextDate=nextOccurrence(date,r.cadence,r.anchor);}}}
function save(text){settle();store();message=text;render();}
function panel(title,body,meta=""){return '<section class="panel"><div class="panel-head"><h2>'+title+'</h2>'+meta+'</div>'+body+'</section>';}
const metric=(label,value,sub)=>'<div class="metric"><div class="kicker">'+label+'</div><b>'+value+'</b><small>'+sub+'</small></div>';
function trend(items){
 const max=Math.max(...items.map(i=>i.value),1);
 const pts=items.map((p,i)=>[18+i*86,140-p.value/max*103]);
 const line=pts.map(([x,y],i)=>(i?"L":"M")+x+" "+y).join(" ");
 return '<svg class="demo-trend" viewBox="0 0 470 172" role="img" aria-label="'+escape(items.map(x=>x.name+" "+money(x.value)).join(", "))+'">'+[35,70,105,140].map(y=>'<path d="M15 '+y+'h440" stroke="#3f3c62" stroke-dasharray="3 5"/>').join("")+'<path d="'+line+' L448 141H18Z" fill="#a4acee" fill-opacity=".12"/><path d="'+line+'" stroke="#a4acee" stroke-width="3" fill="none" stroke-linejoin="round"/>'+pts.map(([x,y],i)=>'<g class="trend-point" tabindex="0"><path d="M18 '+y+'H448 M'+x+' 20V140" stroke="#C59B43" stroke-dasharray="4 4"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="#a4acee"><title>'+items[i].name+" · "+money(items[i].value)+'</title></circle><text x="'+Math.max(62,Math.min(408,x))+'" y="18" fill="#faf6ee" text-anchor="middle">'+money(items[i].value)+'</text></g><text x="'+x+'" y="166" text-anchor="middle" fill="#c8c1d7" font-size="13">'+items[i].name+'</text>').join("")+'</svg>';
}
function breakdown(r){
 if(!r.total)return '<p class="empty">No expenses this month.</p>';
 let offset=0;const gradient=r.groups.map(g=>{const start=offset;offset+=g.value/r.total*100;return g.color+" "+start+"% "+offset+"%"}).join(",");
 return '<div class="donut-wrap"><div class="donut" style="background:conic-gradient('+gradient+')"><span>'+r.groups.length+'<small>'+pluralize(r.groups.length,"category","categories")+'</small></span></div><div class="legend">'+r.groups.map(g=>'<div class="key"><span><i style="background:'+g.color+'"></i>'+escape(g.name)+'</span><b>'+Math.round(g.value/r.total*100)+'%</b></div>').join("")+'</div></div>';
}
const chartPair=(a,b)=>'<div class="chart-grid">'+a+b+'</div>';
function budgetBars(r,edit=false){
 if(!r.comparison.length)return '<p class="empty">Set a budget for this month to compare against actual spending.</p>';
 return r.comparison.map(b=>{const row=data.budgets.find(v=>v.month===month&&v.category===b.name);return '<div class="budget-row '+(b.actual>b.limit?"bad":"")+'"><strong>'+escape(b.name)+'</strong><div class="meters"><span style="width:'+Math.min(100,b.actual/b.limit*100)+'%"></span></div><span>'+money(b.actual)+' / '+money(b.limit)+'</span>'+(edit?rowActions("budget",row.id):"")+'</div>'}).join("");
}
function rowActions(kind,id){return '<div class="row">'+btn("Edit","edit","ghost",'data-kind="'+kind+'" data-id="'+escape(id)+'"')+btn("Delete","delete","ghost",'data-kind="'+kind+'" data-id="'+escape(id)+'"')+'</div>';}
function table(rows){
 if(!rows.length)return '<p class="empty">No matching transactions.</p>';
 return '<div class="table-scroll"><table class="table"><thead><tr><th>Transaction</th><th>Category</th><th>Date</th><th>Payment</th><th class="amount">Amount</th><th>Actions</th></tr></thead><tbody>'+rows.map(e=>'<tr><td class="title-cell">'+escape(e.title)+'<small>'+escape(e.location)+'</small></td><td>'+escape(e.category)+'</td><td>'+escape(e.date)+'</td><td>'+escape(e.payment)+'</td><td class="amount">'+money(e.amount)+'</td><td>'+rowActions("expense",e.id)+'</td></tr>').join("")+'</tbody></table></div>';
}
function filtered(r){return r.rows.filter(e=>(category==="All"||category===e.category)&&[e.title,e.note,e.location,e.payment,e.category].join(" ").toLowerCase().includes(query.toLowerCase()));}
function insights(r){
 const over=r.comparison.filter(b=>b.actual>b.limit),top=r.groups[0];
 return panel("Spending insights",'<div class="tiles">'+[
 ["Top category",top?.name??"No spending",top?money(top.value):"Selected month"],
 ["Budget alerts",over.length?over.length+" exceeded":r.budget?"Within budget":"No overall budget",over.map(i=>i.name).join(", ")||"Monthly and category limits"],
 ["Today / last 7 days",money(r.todaySpend)+" / "+money(r.weekSpend),"Across all categories"],
 ["Month-end estimate",money(r.estimated),"Based on spending pace"]].map(([a,b,c])=>'<div class="tile"><h3>'+escape(a)+'</h3><strong>'+escape(b)+'</strong><small>'+escape(c)+'</small></div>').join("")+'</div>');
}
function purchasePanel(r) {
 return r.plan ? '<div id="decision"></div>' : "";
}
function render(){
 const page=section(),idx=paths.indexOf("/"+page),label=sections[idx],r=report(data,month,now);
 const nav=sections.map((s,i)=>'<a href="#'+paths[i].slice(1)+'" '+(idx===i?'aria-current="page"':'')+'>'+ico(i)+s+'</a>').join("");
 let body="";
 if(page==="dashboard"||page==="analytics"){
 body=(page==="dashboard"?purchasePanel(r):"")+'<div class="metrics">'+metric("Total spent",money(r.total),transactionCount(r.rows.length))+metric("Monthly budget",r.budget?money(r.budget):"Unset","Overall spending limit")+metric("Remaining",r.budget?money(r.budget-r.total):"—","After recorded expenses")+'</div>'+chartPair(panel("Spending trend",trend(r.trend),"<small>Last 6 months</small>"),panel("Category breakdown",breakdown(r)));
 if(page==="dashboard")body+=panel("Recent transactions",table(r.rows.slice(0,5)),'<a class="textlink" href="#transactions">View all</a>');
 else body+=chartPair(panel("Weekly spend",r.weeks.map(w=>'<div class="week-bar"><span>'+w.name+'</span><div class="meters"><span style="width:'+w.value/Math.max(1,...r.weeks.map(k=>k.value))*100+'%"></span></div><b>'+money(w.value)+'</b></div>').join("")),panel("Budget vs actual",budgetBars(r)));
 body+=insights(r);
 if(!data.expenses.length && page==="dashboard"){
   body='<section class="first-entry"><div><div class="eyebrow">Getting started</div><h2>Your first expense.</h2><p>Log a payment to see your spending by category and month.</p>'+btn("Record a payment","add","primary")+'</div><img class="entry-mark" src="/icon.svg" alt=""></section>'+purchasePanel(r)+'<div class="metrics">'+metric("Total spent",money(0),"No transactions yet")+metric("Monthly budget",r.budget?money(r.budget):"Unset","Overall spending limit")+metric("Remaining",r.budget?money(r.budget):"—","After recorded expenses")+'</div>';
 }
 }else if(page==="transactions")body=panel("Transactions",'<div class="filters"><input id="search" aria-label="Search transactions" placeholder="Search title, note, or location" value="'+escape(query)+'"><select id="category" aria-label="Category filter">'+options(["All",...categories],category)+'</select></div><div id="results">'+table(filtered(r))+'</div>',btn("Export CSV","export"));
 else if(page==="budgets")body=panel("Monthly limits",budgetBars(r,true),"<small>Spent / limit</small>");
 else if(page==="recurring")body=panel("Payment schedule",data.rules.length?'<div class="table-scroll"><table class="table"><thead><tr><th>Payment</th><th>Frequency</th><th>Next due</th><th>Amount</th><th>Actions</th></tr></thead><tbody>'+data.rules.map(v=>'<tr><td>'+escape(v.title)+'</td><td>'+escape(v.cadence)+'</td><td>'+escape(v.nextDate)+'</td><td>'+money(v.amount)+'</td><td>'+rowActions("rule",v.id)+'</td></tr>').join("")+'</tbody></table></div>':'<p class="empty">Add a payment schedule to get started.</p>');
 else body=panel("Workspace settings",'<form id="profile"><label>Display name<input name="name" required maxlength="60" value="'+escape(data.name)+'"></label><small>This ledger is saved in this browser on this device. Amounts use INR and dates use India time.</small><button class="btn primary">Save name</button></form>');
 if(page==="dashboard"||page==="analytics"){
   const slot=body.indexOf('<div class="metrics">');
   body=body.slice(0,slot)+'<div id="monthbook"></div>'+body.slice(slot);
 }
 root.innerHTML='<div class="shell"><aside class="sidebar"><a class="brand" href="/"><img src="/icon.svg" alt="">Bahi <span>Atlas</span></a><div class="kicker nav-section">Personal workspace</div><nav class="side-nav">'+nav+'</nav><div class="sidebar-bottom"><a class="nav-exit" href="/">Back to landing page</a><div class="userchip"><span class="avatar">'+escape(data.name.slice(0,1).toUpperCase())+'</span><div><strong>'+escape(data.name)+'</strong><small>This device</small></div></div></div></aside><div class="mainwrap"><header class="appbar"><span class="crumb">Workspace &nbsp; / &nbsp; '+label+'</span><a href="/" class="mobile-brand"><img src="/icon.svg" alt="">Bahi Atlas</a><select class="mobile-nav" id="mobile-nav" aria-label="Navigate">'+options(sections,label)+'</select><button type="button" class="command-key" data-act="commands" aria-label="Quick commands">⌘ / Ctrl K</button><small>Browser ledger · INR</small></header><main class="page"><div class="pagetitle"><div><div class="eyebrow">'+monthName(month)+'</div><h1>'+(page==="dashboard"?"Spending overview":label)+'</h1></div><div class="actions">'+(!["settings","recurring"].includes(page)?'<input aria-label="Report month" id="month" class="month" type="month" value="'+month+'">':'')+(page!=="settings"?btn(page==="budgets"?"Set budget":page==="recurring"?"Add recurring":"+ Add expense","add","primary"):"")+'</div></div>'+(message?'<div role="status" class="notice">'+escape(message)+'</div>':'')+(!storageUsable?'<p class="notice">Browser storage unavailable. Edits last until you reload.</p>':'')+body+'</main></div></div>';
 const decision=root.querySelector("#decision");
 if(decision)mountDecision(decision,r,()=>edit("budget"));
 const book=root.querySelector("#monthbook");if(book)mountMonthbook(book,data,month,now);
}
const source=kind=>kind==="expense"?data.expenses:kind==="budget"?data.budgets:data.rules;
const input=(label,name,type,value,attrs="")=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+escape(value)+'" '+attrs+'></label>';
const select=(label,name,values,value,attrs="")=>'<label>'+label+'<select aria-label="'+escape(label)+'" name="'+name+'" '+attrs+'>'+options(values,value)+'</select></label>';
const closeIcon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
function openDialog(title,content,submitText,onSubmit){
 dialog.innerHTML='<form><div class="panel-head"><h2 id="dialog-title">'+escape(title)+'</h2><button type="button" class="icon-btn" id="close-dialog" aria-label="Close">'+closeIcon+'</button></div>'+content+'<p role="alert" class="error" id="dialog-error"></p><div class="form-foot"><button type="button" id="cancel" class="btn ghost">Cancel</button><button class="btn primary">'+submitText+'</button></div></form>';
 dialog.setAttribute("aria-labelledby","dialog-title");dialog.showModal();dialog.querySelector("#cancel").onclick=dialog.querySelector("#close-dialog").onclick=()=>dialog.close();
 dialog.querySelector("form").onsubmit=e=>{e.preventDefault();try{onSubmit(new FormData(e.currentTarget));dialog.close();}catch(err){dialog.querySelector("#dialog-error").textContent=err.message;}};
}
function edit(kind,row){
 let fields="";
 if(kind!=="budget")fields+=input("Title","title","text",row?.title||"",'required maxlength="100"');
 fields+=input("Amount (₹)","amount","number",row?(row.amount/100).toFixed(2):"",'required min="0.01" max="21474836.47" step="0.01"');
 fields+=select("Category","category",kind==="budget"?["Overall",...categories]:categories,row?.category??(kind==="budget"?"Overall":"Food"),kind==="budget"&&row?"disabled":"");
 if(kind!=="budget")fields+=select("Payment method","payment",payments,row?.payment||"UPI");
 if(kind==="expense")fields+=input("Date","date","date",row?.date??(now.startsWith(month)?now:month+"-01"),"required")+input("Location","location","text",row?.location||"",'maxlength="100"')+'<label class="full">Note<textarea name="note" maxlength="600">'+escape(row?.note)+'</textarea></label>';
 if(kind==="rule")fields+=select("Frequency","cadence",["Monthly","Weekly"],row?.cadence||"Monthly")+input("Next payment","nextDate","date",row?.nextDate||now,'required min="2000-01-01"');
 openDialog((row?"Edit ":"Add ")+(kind==="rule"?"recurring expense":kind),'<div class="form-grid">'+fields+'</div>',"Save",f=>{
   const entry=Object.fromEntries(f);for(const k of Object.keys(entry))entry[k]=entry[k].trim();
   if(kind!=="budget"&&!entry.title)throw Error("Enter a title.");
   if((kind==="rule"&&!validDay(entry.nextDate))||(kind==="expense"&&!validDay(entry.date)))throw Error("Choose a valid date.");
   const amount=amountInPaise(entry.amount);
   const current=kind==="budget"?row??data.budgets.find(b=>b.month===month&&b.category===entry.category):row;
   const value={...row,...entry,id:current?.id??crypto.randomUUID(),amount};
   if(kind==="expense"&&!row)value.occurrence=null;
   if(kind==="budget"){value.month=month;value.category=row?.category??entry.category;}
   if(kind==="rule")value.anchor=row&&row.nextDate===value.nextDate&&row.cadence===value.cadence?row.anchor:Number(value.nextDate.slice(-2));
   const bucket=source(kind);if(current)bucket[bucket.findIndex(v=>v.id===current.id)]=value;else bucket.push(value);
   save("Changes saved.");
 });
}
root.addEventListener("click",e=>{
 const button=e.target.closest("[data-act]");if(!button)return;
 const {act,kind,id}=button.dataset;

 if(act==="commands")openCommands();
 if(act==="add")edit(section()==="budgets"?"budget":section()==="recurring"?"rule":"expense");
 if(act==="edit")edit(kind,source(kind).find(r=>r.id===id));
 if(act==="delete"){const rows=source(kind),i=rows.findIndex(r=>r.id===id);if(i<0)return;openDialog("Delete "+(rows[i].title||rows[i].category)+"?","<p>This removes the selected record from this ledger.</p>","Delete",()=>{rows.splice(i,1);save("Record deleted.");});}
 if(act==="export")exportMonth();
});
function exportMonth(){const url=URL.createObjectURL(new Blob([csv(section()==="transactions"?filtered(report(data,month,now)):report(data,month,now).rows)],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="Bahi-Atlas-"+month+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
root.addEventListener("change",e=>{const el=e.target;if(el.id==="mobile-nav")location.hash=paths[sections.indexOf(el.value)].slice(1);if(el.id==="month"&&/^\d{4}-(0[1-9]|1[0-2])$/.test(el.value)){month=el.value;message="";render();}if(el.id==="category"){category=el.value;render();}});
root.addEventListener("input",e=>{if(e.target.id==="search"){query=e.target.value;document.querySelector("#results").innerHTML=table(filtered(report(data,month,now)));}});
root.addEventListener("submit",e=>{if(e.target.id==="profile"){e.preventDefault();const name=String(new FormData(e.target).get("name")).trim();if(!name)return;data.name=name;save("Profile updated.");}});
let entered=false;
function enterWorkspace(){
 if(document.getElementById("home")&&!paths.includes("/"+location.hash.slice(1)))return;
 if(!entered){settle();store();entered=true;}
 render();
 window.scrollTo(0,0);
}
window.addEventListener("hashchange",()=>{message="";query="";category="All";enterWorkspace();});
window.addEventListener("storage",e=>{
 if(e.key!==key)return;
 try{
   const saved=JSON.parse(e.newValue||"null");
   if(saved?.version!==1)return;
   if(dialog.open)dialog.close();
   data=saved.ledger; message="Ledger updated in another tab.";render();
 }catch{message="Could not read the latest change.";render();}
});
function openCommands(){
 if(root.hidden||dialog.open)return;
 dialog.innerHTML='<div class="commands"><button class="icon-btn" aria-label="Close">'+closeIcon+'</button><h2 id="command-title">Quick commands</h2><div></div></div>';
 dialog.setAttribute("aria-labelledby","command-title");
 dialog.querySelector("button").onclick=()=>dialog.close();
 dialog.showModal();
 mountCommands(dialog.querySelector(".commands>div"),action=>{
   dialog.close();
   if(action==="new")edit("expense");
   else if(action==="export")exportMonth();
   else location.hash=action;
 });
}
addEventListener("keydown",event=>{
 if(!root.hidden && (event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){
   event.preventDefault();
   if(!event.repeat)openCommands();
 }
});
enterWorkspace();
