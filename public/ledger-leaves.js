import {mountCover,selectEdition} from "./showcase/cover.js";
const cover=document.querySelector(".static-cover");
if(cover){
    const refreshCover=mountCover(cover);
    const switches=cover.querySelectorAll(".switch button");
    selectEdition(cover,false);
    cover.querySelector("[data-full-link]").onclick=()=>switches[1].click();
    switches.forEach((button,i)=>button.onclick=()=>{
        switches.forEach(el=>el.setAttribute("aria-pressed",String(el===button)));
        selectEdition(cover,!!i);
    });
    window.addEventListener("hashchange",()=>{
        if(!location.hash || location.hash==="#home")refreshCover();
        requestAnimationFrame(progress);
    });
}
const thread=document.createElement("div");
thread.className="thread";
thread.append(document.createElement("i"));
thread.setAttribute("aria-hidden","true");
document.body.append(thread);
function progress(){
    thread.firstChild.style.transform="scaleY("+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+")";
}
addEventListener("scroll",progress,{passive:true});
addEventListener("resize",progress);
progress();
