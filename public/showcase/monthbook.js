import {billRadar, monthbook, money, monthName,            } from "./finance.js";

const bookEscape=(v       )=>v.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c] ));
const dateLabel=(day       )=>new Date(day+"T12:00:00Z").toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"});
export function mountMonthbook(host            ,ledger       ,month       ,asOf       ,recorded                     ){
    const b=monthbook(ledger,month,asOf,recorded);
    const schedulesOnly=host.hasAttribute("data-book") && !host.hasAttribute("data-spending");
    const saved=Number(host.dataset.day);
    let selected=host.dataset.period===month && b.days[saved-1] ? saved : month===asOf.slice(0,7) ? Number(asOf.slice(8)) : (b.days.findIndex(d=>d.spent||d.due)+1 || 1);
    host.dataset.period=month;
    const tiles=b.days.map((d,i)=>{
        const level=d.spent?Math.max(1,Math.ceil(4*d.spent/b.peak)):0;
        return `<button type="button" class="bk-cell bk-l${level}" data-day="${i+1}" aria-label="${dateLabel(d.date)}${schedulesOnly?"":", recorded "+money(d.spent)}, scheduled ${money(d.due)}" ${d.date===asOf?'aria-current="date"':''}>${i+1}${d.bills.length?'<i aria-hidden="true"></i>':''}</button>`;
    }).join("");
    const next=b.days.find(d=>d.bills.length);
    const outlook=next?`<button type="button" class="bk-next"><span>Next scheduled · ${dateLabel(next.date)}</span><b>${money(next.due)} →</b></button>`:"";
    const change=b.delta===0?"No change":money(Math.abs(b.delta))+(b.delta>0?" more":" less");
    const comparison=b.comparablePeriods
        ? `<strong>${change}</strong><small>${b.current?'Comparing days 1–'+b.cutoff+' of both months':'Comparing both full months'} · vs ${monthName(b.previous,true)}</small><ul>${b.differences.filter(x=>x.change).slice(0,3).map(x=>`<li><details class="movement"><summary>${bookEscape(x.category)} <b>${x.change>0?"+":"−"}${money(Math.abs(x.change))}</b><i class="${x.change>0?"increase":"decrease"}" style="width:${100*Math.abs(x.change/b.differences[0].change)}%"></i></summary>${money(x.before)} → ${money(x.after)}</details></li>`).join("")}</ul>`
        : `<p>${month>asOf.slice(0,7)?"A spending comparison will appear when this month begins.":"Record expenses in both comparison periods to see what changed."}</p>`;
    const radar=billRadar(ledger,asOf,recorded);
    const strip=`<div class="radar"><strong>Bill radar · next 7 days</strong><b>${money(radar.reduce((n,d)=>n+d.due,0))}</b>
        <div>${radar.map(d=>`<span><time datetime="${d.date}">${dateLabel(d.date).split(", ").pop()}</time><b ${d.due?"data-due":""}>${d.due?money(d.due):"—"}</b></span>`).join("")}</div>
        ${radar.flatMap(d=>d.bills.map(rule=>`<small>${dateLabel(d.date)} · ${bookEscape(rule.title)} · ${money(rule.amount)}</small>`)).join("")}</div>`;
    host.innerHTML=`<section class="bk-spread" aria-label="Pocket calendar"><header class="bk-top"><div><small>BAHI ATLAS &nbsp; / &nbsp; MONTHLY RECORD</small><h2>Pocket calendar</h2></div><b class="bk-stamp">${bookEscape(monthName(month))}</b></header><div class="bk-grid"><div class="bk-sheet"><div class="bk-week" aria-hidden="true">${["M","T","W","T","F","S","S"].map(v=>'<span>'+v+'</span>').join("")}</div><div class="bk-dates" role="group" aria-label="Choose a ledger day">${'<span></span>'.repeat(b.lead)}${tiles}</div><div class="bk-key"><span><i></i> Scheduled bill</span><span><b></b> Higher recorded spend</span></div></div><div class="bk-notes">${outlook}<section class="bk-detail" aria-live="polite"></section><details class="bk-compare"><summary>What changed this month?</summary>${comparison}</details></div></div>${strip}</section>`;
    const panel=host.querySelector             (".bk-detail") ;
    const buttons=Array.from(host.querySelectorAll                   (".bk-cell"));
    function choose(day       ,focus=false){
        selected=day;host.dataset.day=String(day);
        const d=b.days[day-1];
        buttons.forEach((btn,i)=>{btn.setAttribute("aria-pressed",String(i===day-1));btn.tabIndex=i===day-1?0:-1});
        const rows=[...d.entries.map(e=>({title:e.title,caption:e.category+" · "+e.payment,amount:e.amount})),
            ...d.bills.map(r=>({title:r.title,caption:"Scheduled · "+r.cadence,amount:r.amount}))];
        panel.innerHTML=`<small>DAILY ENTRY</small><h3>${dateLabel(d.date)}</h3><dl>${schedulesOnly?"":"<div><dt>Recorded</dt><dd>"+money(d.spent)+"</dd></div>"}<div><dt>Scheduled</dt><dd>${money(d.due)}</dd></div></dl>${rows.length?'<ul>'+rows.map(row=>`<li><div>${bookEscape(row.title)}<small>${bookEscape(row.caption)}</small></div><b>${money(row.amount)}</b></li>`).join("")+'</ul>':'<p>No entries for this day. Pick another date to explore.</p>'}`;
        if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
            panel.getAnimations().forEach(a=>a.cancel());
            panel.animate([{transform:"translateY(8px)",opacity:.45},{transform:"translateY(-1px)",offset:.7},{transform:"none",opacity:1}],{duration:300,easing:"cubic-bezier(.22,1,.36,1)"});
        }
        if(focus)buttons[day-1].focus();
    }
    buttons.forEach((btn,i)=>{
        btn.onclick=()=>choose(i+1);
        btn.onkeydown=e=>{
            const offsets                      ={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:1-selected,End:b.days.length-selected};
            if(!(e.key in offsets))return;e.preventDefault();choose(Math.max(1,Math.min(b.days.length,selected+offsets[e.key])),true);
        };
    });
    const jump=host.querySelector                   (".bk-next");
    if(jump && next)jump.onclick=()=>choose(Number(next.date.slice(8)),true);
    choose(selected);
}
