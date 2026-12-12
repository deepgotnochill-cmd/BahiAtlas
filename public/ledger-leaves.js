import {mountCover,selectEdition} from "./showcase/cover.js";
const cover=document.querySelector(".static-cover");
if(cover){
    const refreshCover=mountCover(cover);
    const switches=cover.querySelectorAll(".switch button");
    selectEdition(cover,false);
    switches.forEach((button,i)=>button.onclick=()=>{
        switches.forEach(el=>el.setAttribute("aria-pressed",String(el===button)));
        selectEdition(cover,!!i);
    });
    const observer=new IntersectionObserver(entries=>{
        for(const entry of entries)if(entry.intersectionRatio>=.2){
            entry.target.classList.add("seen");
            observer.unobserve(entry.target);
        }
    },{threshold:.2});
    cover.querySelectorAll(".leaf").forEach(el=>observer.observe(el));
    window.addEventListener("hashchange",()=>{
        if(!location.hash || location.hash==="#home")refreshCover();
        requestAnimationFrame(progress);
    });
}
const thread=document.createElement("div");
thread.className="thread";
thread.innerHTML="<i></i>";
thread.setAttribute("aria-hidden","true");
document.body.append(thread);
function progress(){
    thread.firstChild.style.transform="scaleY("+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+")";
}
addEventListener("scroll",progress,{passive:true});
addEventListener("resize",progress);
progress();
