import {today,emptyLedger,report,amountInPaise,purchaseDecision,money} from "./finance";
import {mountMonthbook} from "./monthbook-view";
import {showGauge} from "./decision-view";

export function selectEdition(root:HTMLElement,full:boolean) {
    root.dataset.full=String(full);
    root.querySelectorAll<HTMLElement>(".edition-copy article").forEach((a,i)=>a.hidden=i!==Number(full));
    root.querySelector<HTMLElement>("[data-flow-title]")!.textContent=(full?"Full-Stack":"Browser")+" Edition · follow a transaction";
    root.querySelectorAll<HTMLDetailsElement>("[data-layer]").forEach((el,i)=>{
        el.hidden=i!==0 && (full?i>4:i<5);
        el.open=false;
        el.removeAttribute("data-lit");
    });
}

export function mountCover(root:HTMLElement){
    const book=root.querySelector<HTMLElement>("[data-book]")!;
    const balance=root.querySelector<HTMLInputElement>("[data-balance]")!;
    const price=root.querySelector<HTMLInputElement>("[data-price]")!;
    const loadBills=root.querySelector<HTMLInputElement>("[data-load]")!;
    const output=root.querySelector("output")!;
    const dial=root.querySelector<HTMLElement>(".dial")!;
    const date=today(), period=date.slice(0,7);
    const ledger=emptyLedger();
    let summary=report(ledger,period,date);
    function calculate(){
        try{
            const budget=balance.value.trim()?amountInPaise(balance.value):0;
            const result=purchaseDecision({...summary,budget},price.value);
            showGauge(dial,result);
            output.textContent=!result?"Enter your balance before bills.":result.free<0?money(-result.free)+" short after bills":
                money(result.daily)+" per day · "+money(summary.plan!.reserved)+" reserved this month";
        } catch(err){
            showGauge(dial,null);
            output.textContent=(err as Error).message;
        }
    }
    function refresh(){
        ledger.rules=[];
        const recorded=new Set<string>();
        let failed=false;
        if(loadBills.checked){
            try{
                const path=new URL(loadBills.dataset.path!,location.href).pathname;
                const saved=JSON.parse(localStorage.getItem("expenseiq.ledger.v2:"+path)||"null");
                if(saved?.version===1 && Array.isArray(saved.ledger?.rules) && Array.isArray(saved.ledger?.expenses)){
                    ledger.rules=saved.ledger.rules;
                    // Only occurrence keys are needed to suppress already recorded bills.
                    for(const row of saved.ledger.expenses) if(row.occurrence)recorded.add(row.occurrence);
                }
            } catch {failed=true;loadBills.checked=false;ledger.rules=[];}
        }
        summary=report(ledger,period,date,recorded);
        mountMonthbook(book,ledger,period,date,recorded);
        calculate();
        if(failed)output.textContent="Browser schedules unavailable.";
    }
    balance.oninput=price.oninput=calculate;
    loadBills.onchange=refresh;
    refresh();
    root.querySelectorAll<HTMLElement>("[data-layer]").forEach(layer=>{
        const light=()=>root.querySelectorAll<HTMLElement>("[data-layer]").forEach(el=>
            el.toggleAttribute("data-lit",Number(el.dataset.layer)<=Number(layer.dataset.layer)));
        layer.onpointerenter=light;
        layer.querySelector("summary")!.onfocus=light;
        layer.onclick=light;
    });
    const motionOK=matchMedia("(prefers-reduced-motion: no-preference)");
    root.querySelectorAll<HTMLElement>(".feature-card").forEach(card=>{
        card.onpointermove=e=>{
            if(!motionOK.matches||e.pointerType!=="mouse")return;
            const box=card.getBoundingClientRect();
            card.style.setProperty("--pull",(e.clientX-box.left-box.width/2)*.045+"px");
            card.style.setProperty("--glint",(e.clientX-box.left)+"px");
        };
        card.onpointerleave=()=>card.style.removeProperty("--pull");
    });
    return refresh;
}
