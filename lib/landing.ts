const features = [
  { title: "Pocket calendar", text: "Pick a date to see what you paid, what is due, and how this month compares.", icon: "M4 4h16v16H4z M8 9h8 M8 14h5", route: "analytics" },
  { title: "Budgets", text: "Set a monthly limit and decide how much each category gets.", icon: "M3 18a9 9 0 0118 0 M12 16l4-5 M3 19h18", route: "budgets" },
  { title: "Recurring expenses", text: "Schedule rent, subscriptions, and recharges on your own calendar.", icon: "M3 11a8 8 0 0114-5l3 2 M20 3v5h-5 M21 13a8 8 0 01-14 5l-3-2 M4 21v-5h5", route: "recurring" }
];

const leaves = [
  { tab: "Record", title: "Trace every rupee.", link: "View transactions", route: "transactions" },
  { tab: "Reserve", title: "Give bills their space.", link: "View recurring bills", route: "recurring" },
  { tab: "Rehearse", title: "Try the spend first.", link: "See my daily budget", route: "dashboard" }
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

export function landing(workspace = "/showcase/index.html", join = "/signup", signin = "/signin", local = false) {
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
  const tabs = leaves.map(({tab,route}, index) => `<label class="fold-tab"><input type="radio" name="cover-view" value="${route}" ${index === 0 ? "checked" : ""}><span>${tab}</span></label>`).join("");
  const sheets = leaves.map(({route,title,link}) => `<div class="fold-sheet sheet-${route}">
    <div class="fold-bottom"><h2>${title}</h2>
    <a href="${routeLink(route)}">${link} <span aria-hidden="true">↗</span></a></div></div>`).join("");
  const cards = features.map(({title,text,icon,route}) => `<a class="feature-card" href="${routeLink(route)}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icon}"/></svg>
    <h3>${title}</h3><p>${text}</p></a>`).join("");

  return `<atlas-cover class="landing edition"><header class="topbar"><div class="wrap navwrap">
    <a class="brand" href="/" aria-label="Bahi Atlas home">${brand}</a>
    <nav aria-label="Main navigation"><a href="#features">Features</a><a href="#developer">Developer</a><a href="${workspace}">Workspace</a></nav>
    <div class="navright">${local ? "" : '<a class="textlink" href="'+signin+'">Sign in</a>'}<a class="btn primary sm" href="${destination}">${local ? "Open workspace" : "Get started"}</a></div>
  </div></header><main>
  <section class="hero"><div class="wrap hero-inner"><div class="hero-copy"><div class="eyebrow"><span class="dash"></span> Zenzi edition · A Gen Z ledger</div>
    <h1 aria-label="Bahi Atlas"><span>Bahi<span aria-hidden="true" class="reflection">Bahi</span></span> <em>Atlas<span aria-hidden="true" class="reflection">Atlas</span></em></h1><p>From chai runs to rent day, track every rupee and see what’s left to spend this month.</p>
    <div class="ctas"><a class="btn primary" href="${destination}">${local ? "Open my ledger" : "Create my ledger"}</a><a class="btn secondary" href="${local ? "#features" : workspace}">${local ? "Explore features" : "Try in this browser"}</a></div></div>
    <div class="art-bar"><fieldset class="folio">
      <legend class="visually-hidden">Choose an artwork. Use arrow keys to change the selection.</legend>
      ${plates}
    </fieldset></div></div>
  </section>
  <div class="loom-rule" aria-hidden="true"></div>
  <section id="features" class="wrap features"><div class="feature-heading"><div class="eyebrow"><span class="dash"></span> Your workspace</div><h2>What’s left this month?</h2></div>
    <div class="desk"><div class="feature-grid">${cards}</div>
    <fieldset class="fold"><legend class="visually-hidden">Explore the ledger</legend>${tabs}<ledger-leaves class="fold-photo"><img src="/media/indigo-bahi.webp" width="1080" height="720" loading="lazy" alt="Indigo cloth ledger tied with marigold thread, with a woven diamond border">
      <div class="paper calendar-leaf"><div class="paper-head"><span>Pocket calendar</span><span>IST</span></div>
        <strong data-calendar-month></strong><div class="calendar-grid" data-calendar-grid></div></div>
      <div class="paper slip-leaf"><div class="paper-head"><span>Spending slip</span><span>INR</span></div>
        <label>Money left for the month<input data-amount inputmode="decimal" placeholder="₹ 0.00" autocomplete="off"></label>
        <div class="slip-total"><span>Per day for the next <b data-days></b></span><output aria-live="polite">—</output></div></div>
    </ledger-leaves>${sheets}</fieldset>
    </div></section>
  <section id="developer" class="wrap maker" aria-labelledby="maker-heading">
    <div class="maker-credit"><img src="/media/deep.webp" width="144" height="144" alt="Deep Datta Chaudhury" loading="lazy"><div><span class="eyebrow">The developer</span><h2 id="maker-heading">Deep Datta Chaudhury</h2><a href="https://github.com/deepgotnochill-cmd">GitHub profile ↗</a></div></div>
    <div class="maker-note"><p>The name comes from <i>bahi</i>, a traditional Indian account book. I built Bahi Atlas after moving from Siliguri to Delhi for college. I wanted to see what was left after rent, metro rides, and meals before deciding what to spend next.</p>
    </div>
  </section></main>
  <footer class="wrap"><a class="brand" href="/">${brand}</a><a href="#developer">Meet the developer ↑</a></footer></atlas-cover>`;
}
