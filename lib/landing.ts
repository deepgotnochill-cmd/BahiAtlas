const features = [
  { title: "Pocket calendar", text: "Pick a date to see what you paid, what is due, and how this month compares.", icon: "M4 4h16v16H4z M8 9h8 M8 14h5", route: "analytics" },
  { title: "Budgets", text: "Set a monthly limit and decide how much each category gets.", icon: "M3 18a9 9 0 0118 0 M12 16l4-5 M3 19h18", route: "budgets" },
  { title: "Recurring expenses", text: "Schedule rent, subscriptions, and recharges on your own calendar.", icon: "M3 11a8 8 0 0114-5l3 2 M20 3v5h-5 M21 13a8 8 0 01-14 5l-3-2 M4 21v-5h5", route: "recurring" }
];

const collection = [
  ["battle", "Battle of Haldighati", "Chokha · 1822", "Chokha,_Battle_of_Haldighati,_painted_1822.jpg"],
  ["mewar", "Maharana Pratap", "Sisodia dynasty · Mewar · c. 1880 miniature", "Miniature_painting_of_Maharana_Pratap_Singh_of_Mewar_State,_after_an_older_work,_ca.1880.jpg"],
  ["dinar", "Samudragupta’s gold dinar", "Gupta dynasty · LACMA", "Dinar_of_Samudragupta_LACMA_M.84.110.1_(2_of_2).jpg"],
  ["sanchi", "Ashoka at Ramagrama", "Sanchi relief · Photo Dharma", "Ashoka%27s_visit_to_the_Ramagrama_stupa_Sanchi_Stupa_1_Southern_gateway.jpg", "by/2.0"],
  ["lion", "Ashoka’s Lion Capital", "Sarnath · c. 250 BCE · Chrisi1964", "Sarnath_capital.jpg", "by-sa/4.0"],
  ["chola", "Brihadisvara Temple", "Chola dynasty · Thanjavur · RMUKU83", "Brihadisvara_Temple,_Thanjavur.jpg", "by-sa/4.0"],
  ["krishna", "Krishna lifting Govardhan", "National Museum · New Delhi", "Krishna_Lifting_Mount_Govardhan_-_Google_Art_Project.jpg"]
];

export function folios(workspace = "/showcase/index.html", join = "/signup", signin = "/signin", local = false) {
  const destination = local ? workspace : join;
  const routeLink = (route: string) => local ? (workspace === "#dashboard" ? "" : workspace) + "#" + route : "/" + route;
  const plates = collection.map(([id, name, credit, source, license], i) => `
    <label class="arch" title="${name}">
      <input class="visually-hidden" type="radio" name="plate" aria-label="${name}" ${i === 0 ? "checked" : ""}>
      <img src="/media/${id}.webp" alt="" fetchpriority="${i === 0 ? "high" : "low"}">
    </label>
    <div class="scene scene-${id}" aria-hidden="true"><img src="/media/${id}.webp" alt="" fetchpriority="${i === 0 ? "high" : "low"}"></div>
    <div class="imprint"><a href="https://commons.wikimedia.org/wiki/File:${source}" target="_blank" rel="noopener noreferrer">${name} ↗</a>
      <small>${credit}${license ? ` · <a href="https://creativecommons.org/licenses/${license}/">CC ${license.replace("/", " ").toUpperCase()}</a> · Cropped` : ""}</small>
    </div>`).join("");
  const brand = '<img src="/icon.svg" alt="">Bahi <span>Atlas</span>';
  const cards = features.map(({title,text,icon,route}) => `<a class="feature-card" href="${routeLink(route)}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icon}"/></svg>
    <h3>${title}</h3><p>${text}</p></a>`).join("");

  const header = `<header class="topbar"><div class="wrap navwrap"><a class="brand" href="/">${brand}</a>
    <nav><a href="#features">Features</a><a href="#editions">Editions</a><a href="#docs">Docs</a></nav>
    <div class="navright">${local?"":'<a href="'+signin+'">Sign in</a>'}<a class="btn primary sm" href="${destination}">${local?"Open ledger":"Get started"}</a></div></div></header>`;
  const layers = [
    ["Interface","Enter a date and an amount in rupees. Both editions calculate in whole paise."],
    ["Zod","The ledger API checks the shape, amount and calendar date of each change."],
    ["Next.js","The route checks the session and origin before accepting a write."],
    ["Prisma","Database operations use the signed-in account’s ID."],
    ["PostgreSQL","Your transactions, limits and schedules persist across sessions."],
    ["Browser checks","The form checks dates and converts decimal input to integer paise on this device."],
    ["localStorage","The ledger stays in this browser profile. Export transactions before clearing site data."]
  ];
  const flow = layers.map(([name,detail],i)=>`<details data-layer="${i}"><summary>${name}</summary><p>${detail}</p></details>`).join("");
  const pages = [
    {id:"cover",parts:[`<div class="intro"><div class="eyebrow">Bahi Atlas &nbsp; / &nbsp; Personal ledger</div>
    <h1>Every rupee <br>has a story. <br><em>Know yours.</em></h1>
    <p>Try a purchase before you pay. See what’s left for each day after the bills are covered.</p>
    <div class="ctas"><a class="btn primary" href="${workspace}">Open browser ledger ↗</a><a class="textlink" href="#features">Explore ↓</a></div></div>`,
    `<div class="deskbook"><div data-book></div><div class="slip">
    <div class="eyebrow">Spending slip &nbsp; / &nbsp; INR</div><h2>Before I spend</h2>
    <label>Left this month (₹)<input inputmode="decimal" data-balance placeholder="0.00" autocomplete="off"></label>
    <label>Possible purchase (₹)<input inputmode="decimal" data-price placeholder="0.00" autocomplete="off"></label>
    <div class="dial"></div><output aria-live="polite"></output>
    <label class="opt"><input type="checkbox" data-load data-path="${workspace}"> Include this browser’s scheduled bills</label>
    <small>Preview only. Nothing is saved.</small></div></div>`]},
    {id:"features",parts:["<h2>Money, with meaning.</h2>",`<div class="feature-grid">${cards}</div>`]},
    {id:"name",parts:[`<div><h2>The name</h2><p>A <i>bahi-khata</i> is a book of accounts. Open it at a date to see the details. Step back to see the patterns. That wider view is the Atlas.</p></div>`,
    '<img class="cloth" src="/media/indigo-bahi.webp" alt="Cloth-bound bahi with marigold thread" loading="lazy">']},
    {id:"experience",parts:['<h2>The experience</h2><p>Choose a work from the collection to change the cover of this folio.</p>',
    `<div class="gallery"><fieldset class="folio"><legend class="visually-hidden">Select a painting</legend>${plates}</fieldset></div>`]},
    {id:"editions",parts:['<h2>Two editions, one vision.</h2>',"switch",
    `<div class="edition-copy"><article><p>Keep a ledger on this device without an account. Export a month of transactions as CSV.</p><a class="textlink" href="${workspace}">Open Browser Edition ↗</a></article><article hidden><p>Sign in to access the same ledger across devices. Your browser ledger stays separate.</p>${local?"Requires a server installation.":'<a class="textlink" href="/signup">Create an account ↗</a>'}</article></div>`]},
    {id:"principles",parts:["<h2>Built differently</h2>","<p>Start with a blank book. Scheduled bills stay separate from recorded payments in your forecast. Every daily limit rounds down to the paise.</p>"]},
    {id:"technology",parts:["<h2>Technology</h2>",`<div><p data-flow-title>Browser Edition · follow a transaction</p><div class="blueprint">${flow}</div></div>`]},
    {id:"docs",parts:['<h2>Developer docs</h2>',`<div><h3>Product documents</h3><div class="blueprint">${[["Architecture","Trace the two storage paths in Technology. The preview builder compiles the same finance helpers used by the private workspace."],["Privacy","Preview amounts stay in memory. Browser data is local to a profile and is visible to anyone using that profile."],["Deployment","Build the standalone HTML with node scripts/build-demo.mjs. The account edition also requires PostgreSQL and NextAuth configuration."]].map(([name,text])=>`<details><summary>${name}</summary><p>${text}</p><a href="https://github.com/deepgotnochill-cmd/BahiAtlas/blob/main/docs/${name.toUpperCase()}.md">Read online ↗</a></details>`).join("")}</div></div>`]},
    {id:"developer",parts:['<div class="credit"><img width="100" height="100" src="/media/deep.webp" loading="lazy" alt="Deep Datta Chaudhury"><div><div class="eyebrow">The builder</div><h2>Deep Datta Chaudhury</h2></div></div>',
    '<p>I built Bahi Atlas after moving from Siliguri to Delhi for college. I wanted to see what was left after rent, metro rides, and meals before deciding what to spend next.<br><a class="textlink" href="https://github.com/deepgotnochill-cmd">GitHub profile ↗</a></p>']}
  ];
  return {header,pages};
}

export const editions=["Browser Edition","Full-Stack Edition"];
export function landing(workspace="/showcase/index.html",join="/signup",signin="/signin",local=false){
  const {header,pages}=folios(workspace,join,signin,local);
  const toggle='<div class="switch">'+editions.map((label,i)=>`<button aria-pressed="${!i}">${label}</button>`).join("")+'</div>';
  return `<div class="neo static-cover">${header}<main>${pages.map(({id,parts})=>`<section id="${id}" class="leaf wrap"><svg class="rule" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 2"><path pathLength="1" d="M0 1H100"/></svg>${parts.map(part=>'<div class="piece">'+(part==="switch"?toggle:part)+'</div>').join("")}</section>`).join("")}</main></div>`;
}
