import {paths,sections} from "./finance.js";
export function mountCommands(host             , run                       ) {
    host.innerHTML='<input type="search" aria-label="Search commands" placeholder="Find a page or action" autocomplete="off"><div></div><small role="status"></small>';
    const input=host.querySelector("input") ;
    const choices=host.querySelector("div") ;
    const actions=[...paths.map(p=>p.slice(1)),"new","export"];
    const buttons=[...sections,"New transaction","Export CSV"].map((label,i)=>{
        const button=document.createElement("button");
        button.type="button";
        button.textContent=label;
        button.onclick=()=>run(actions[i]);
        choices.append(button);
        return button;
    });
    const visible=()=>buttons.filter(b=>!b.hidden);
    input.oninput=()=>{
        buttons.forEach(b=>b.hidden=!b.textContent .toLowerCase().includes(input.value.trim().toLowerCase()));
        host.querySelector("small") .textContent=visible().length?"":"No matching commands";
    };
    host.onkeydown=e=>{
        const list=visible();
        if(e.target===input&&e.key==="Enter") {e.preventDefault();list[0]?.click();return;}
        if(!list.length||!["ArrowDown","ArrowUp"].includes(e.key))return;
        e.preventDefault();
        const index=list.findIndex(b=>b===e.target);
        const next=e.key==="ArrowDown"?index+1:index<0?list.length-1:index-1;
        list[(next+list.length)%list.length].focus();
    };
    input.focus();
}
