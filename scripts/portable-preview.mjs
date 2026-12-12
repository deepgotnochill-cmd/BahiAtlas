import {readFile,writeFile,mkdir,cp} from "node:fs/promises";
import {landing, fonts, backdrop} from "./render-cover.mjs";
const root=new URL("../",import.meta.url);
const get=p=>readFile(new URL(p,root),"utf8");
const [theme,extra,logo,finance,demo]=await Promise.all(["public/theme.css","public/showcase/demo.css","public/icon.svg","public/showcase/finance.js","public/showcase/demo.js"].map(get));
const svg=s=>"data:image/svg+xml;base64,"+Buffer.from(s).toString("base64");
const home=landing("#dashboard").replaceAll('href="/"','href="#home"').replaceAll('src="/icon.svg"','src="'+svg(logo)+'"');
const app=demo.replace(/^import [^\n]+\n/gm,"").replaceAll('href="/"','href="#home"').replaceAll('src="/icon.svg"','src="'+svg(logo)+'"');
const decisionView=(await get("public/showcase/decision.js")).replace(/^import [^\n]+\n/gm,"").replace(/^export /gm,"");
const book=(await get("public/showcase/monthbook.js")).replace(/^import [^\n]+\n/gm,"").replace(/^export /gm,"");
const coverCode=(await get("public/showcase/commands.js")+"\n"+await get("public/showcase/cover.js")+"\n"+await get("public/ledger-leaves.js")).replace(/^import [^\n]+\n/gm,"").replace(/^export /gm,"");
const script=finance.replace(/^export /gm,"")+"\n"+book+"\n"+decisionView+"\n"+coverCode+"\n"+app+`
function showRoute(){
 const inApp=paths.includes("/"+location.hash.slice(1));
 document.getElementById("home").hidden=inApp;document.getElementById("app").hidden=!inApp;
 document.title=inApp?sections[paths.indexOf("/"+location.hash.slice(1))]+" · Bahi Atlas":"Bahi Atlas — Your money, in focus.";
 if(!inApp&&location.hash==="#home")window.scrollTo(0,0);
 if(!inApp&&["#cover","#features","#developer","#editions","#docs","#slip-balance","#faq"].includes(location.hash))requestAnimationFrame(()=>document.querySelector(location.hash).scrollIntoView());
}
addEventListener("hashchange",showRoute);showRoute();`;
const html='<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0e152b"><link rel="icon" href="'+svg(logo)+'">'+fonts+'<title>Bahi Atlas</title><style>'+theme+extra+(await get("public/edition.css"))+(await get("public/showcase/tokens.css"))+'</style></head><body>'+backdrop+'<div id="home">'+home+'</div><div id="app" hidden></div><dialog id="editor" class="native-dialog"></dialog><script type="module">'+script+'</script></body></html>';
const media = [
 ...["battle","mewar","dinar","sanchi","lion","chola","krishna"].map(id=>[id+".webp","image/webp"]),
 ["deep.webp","image/webp"],["indigo-bahi.webp","image/webp"]
];
await mkdir(new URL("dist/pages/",root),{recursive:true});
await cp(new URL("public/media/",root),new URL("dist/pages/media/",root),{recursive:true});
await writeFile(new URL("dist/pages/index.html",root),html.replaceAll('"/media/', '"media/'));
let offline=html;
for(const [name,type] of media){
 const bytes=await readFile(new URL("public/media/"+name,root));
 offline=offline.replaceAll('/media/'+name,'data:'+type+';base64,'+bytes.toString("base64"));
}
await writeFile(new URL("dist/BahiAtlas-Preview.html",root),offline);
