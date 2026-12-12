import {mkdir,readFile,writeFile,cp} from "node:fs/promises";
import {stripTypeScriptTypes} from "node:module";
import {landing, fonts, backdrop} from "./render-cover.mjs";
const root=new URL("../",import.meta.url);
const file=p=>new URL(p,root);
await mkdir(file("public/showcase/"),{recursive:true});
const tokens=await readFile(file("app/globals.css"),"utf8");
await writeFile(file("public/showcase/tokens.css"),tokens);
const finance=stripTypeScriptTypes(await readFile(file("lib/finance.ts"),"utf8"));
await writeFile(file("public/showcase/finance.js"),finance.replace(/^ +$/gm,""));
for(const name of ["monthbook","decision","cover","commands"]){
 const view=stripTypeScriptTypes(await readFile(file("lib/"+name+"-view.ts"),"utf8")).replace('"./finance"','"./finance.js"').replace('"./monthbook-view"','"./monthbook.js"').replace('"./decision-view"','"./decision.js"');
 await writeFile(file("public/showcase/"+name+".js"),view.replace(/^ +$/gm,""));
}
const shell=(title,body,script="")=>'<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0e152b"><meta name="description" content="Bahi Atlas student expense tracker. Explore monthly spending, transactions and budgets in INR.">'+fonts+'<title>'+title+'</title><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/theme.css"><link rel="stylesheet" href="/showcase/demo.css"><link rel="stylesheet" href="/edition.css"><link rel="stylesheet" href="/showcase/tokens.css"></head><body>'+backdrop+body+script+'</body></html>';
await writeFile(file("public/showcase/index.html"),shell("Browser ledger · Bahi Atlas",'<div id="app"></div><dialog id="editor" class="native-dialog"></dialog><noscript>Enable JavaScript to use the browser ledger.</noscript>','<script type="module" src="/ledger-leaves.js"></script><script type="module" src="/showcase/demo.js"></script>'));
await mkdir(file("dist/"),{recursive:true});
await cp(file("public/"),file("dist/"),{recursive:true});
await writeFile(file("dist/index.html"),shell("Bahi Atlas — Your money, in focus.",landing("/showcase/index.html"),'<script type="module" src="/ledger-leaves.js"></script>'));await import("./portable-preview.mjs");
