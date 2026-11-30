import {readFile,writeFile} from "node:fs/promises";
import {landing} from "../lib/landing.ts";
const root=new URL("../",import.meta.url);
const get=p=>readFile(new URL(p,root),"utf8");
const [theme,extra,logo,statement,finance,demo]=await Promise.all(["public/theme.css","public/showcase/demo.css","public/icon.svg","public/statement.svg","public/showcase/finance.js","public/showcase/demo.js"].map(get));
const svg=s=>"data:image/svg+xml;base64,"+Buffer.from(s).toString("base64");
const home=landing("#dashboard","","",true).replaceAll('href="/"','href="#home"').replaceAll('src="/icon.svg"','src="'+svg(logo)+'"').replaceAll('src="/statement.svg"','src="'+svg(statement)+'"');
const app=demo.replace(/^import [^\n]+\n/,"").replaceAll('href="/"','href="#home"').replaceAll('src="/icon.svg"','src="'+svg(logo)+'"');
const script=finance.replace(/^export /gm,"")+"\n"+app+`
function showRoute(){
 const inApp=paths.includes("/"+location.hash.slice(1));
 document.getElementById("home").hidden=inApp;document.getElementById("app").hidden=!inApp;
 document.title=inApp?sections[paths.indexOf("/"+location.hash.slice(1))]+" · ExpenseIQ":"ExpenseIQ — Your money, in focus.";
 if(!inApp&&["#features","#workspace"].includes(location.hash))requestAnimationFrame(()=>document.querySelector(location.hash).scrollIntoView());
}
addEventListener("hashchange",showRoute);showRoute();`;
const html='<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ExpenseIQ</title><style>'+theme+extra+(await get("public/edition.css"))+'</style></head><body><div id="home">'+home+'</div><div id="app" hidden></div><dialog id="editor" class="native-dialog"></dialog><script type="module">'+script+'</script></body></html>';
await writeFile(new URL("dist/ExpenseIQ-Preview.html",root),html);