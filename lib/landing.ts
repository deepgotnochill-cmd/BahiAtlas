const features = [
  { title: "Transactions", text: "Keep the amount, payment method, place, and note together.", icon: "M4 4h16v16H4z M8 9h8 M8 14h5", route: "transactions" },
  { title: "Budgets", text: "Set a monthly limit and decide how much each category gets.", icon: "M3 18a9 9 0 0118 0 M12 16l4-5 M3 19h18", route: "budgets" },
  { title: "Recurring expenses", text: "Schedule rent, subscriptions, and recharges on your own calendar.", icon: "M3 11a8 8 0 0114-5l3 2 M20 3v5h-5 M21 13a8 8 0 01-14 5l-3-2 M4 21v-5h5", route: "recurring" }
];

const leaves = [
  { tab: "Record", title: "Trace every rupee.", link: "View transactions", route: "transactions", mark: "₹" },
  { tab: "Reserve", title: "Give bills their space.", link: "View recurring bills", route: "recurring", mark: "≋" },
  { tab: "Rehearse", title: "Try the spend first.", link: "See my daily budget", route: "dashboard", mark: "÷" }
];

export function landing(workspace = "/showcase/index.html", join = "/signup", signin = "/signin", local = false) {
  const destination = local ? workspace : join;
  const routeLink = (route: string) => local ? (workspace === "#dashboard" ? "" : workspace) + "#" + route : "/" + route;
  const brand = '<img src="/icon.svg" alt="">Bahi <span>Atlas</span>';
  const tabs = leaves.map(({tab,route}, index) => `<label class="fold-tab"><input type="radio" name="cover-view" value="${route}" ${index === 0 ? "checked" : ""}><span>${tab}</span></label>`).join("");
  const sheets = leaves.map(({route,title,link,mark}) => `<div class="fold-sheet sheet-${route}">
    <span class="fold-art" aria-hidden="true">${mark}</span><div class="fold-bottom"><h2>${title}</h2>
    <a href="${routeLink(route)}">${link} <span aria-hidden="true">↗</span></a></div></div>`).join("");
  const cards = features.map(({title,text,icon,route}) => `<a class="feature-card" href="${routeLink(route)}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icon}"/></svg>
    <h3>${title}</h3><p>${text}</p></a>`).join("");

  return `<div class="landing edition"><header class="topbar"><div class="wrap navwrap">
    <a class="brand" href="/" aria-label="Bahi Atlas home">${brand}</a>
    <nav aria-label="Main navigation"><a href="#features">Features</a><a href="#developer">Developer</a><a href="${workspace}">Workspace</a></nav>
    <div class="navright">${local ? "" : '<a class="textlink" href="'+signin+'">Sign in</a>'}<a class="btn primary sm" href="${destination}">${local ? "Open workspace" : "Get started"}</a></div>
  </div></header><main>
  <section class="wrap hero"><div class="hero-copy"><div class="eyebrow"><span class="dash"></span> Personal finance / INR</div>
    <h1>Where did my<br><em>money go?</em></h1><p>Track the metro fare, the monthly rent, and everything in between. See what's left before your next payment.</p>
    <div class="ctas"><a class="btn primary" href="${destination}">${local ? "Open my ledger" : "Create my ledger"}</a><a class="btn secondary" href="${local ? "#features" : workspace}">${local ? "Explore features" : "Try in this browser"}</a></div></div>
    <fieldset class="fold"><legend class="visually-hidden">Explore the ledger</legend>${tabs}${sheets}</fieldset>
  </section>
  <section id="features" class="wrap features"><div class="feature-heading"><div class="eyebrow"><span class="dash"></span> Your workspace</div><h2>One ledger for the whole month.</h2></div><div class="feature-grid">${cards}</div></section>
  <section id="developer" class="wrap maker" aria-labelledby="maker-heading">
    <div class="maker-credit"><img src="/media/deep.webp" width="144" height="144" alt="Deep Datta Chaudhury" loading="lazy"><div><span class="eyebrow">The developer</span><h2 id="maker-heading">Deep Datta Chaudhury</h2><a href="https://github.com/deepgotnochill-cmd">GitHub profile ↗</a></div></div>
    <div class="maker-note"><p>The name comes from <i>bahi</i>, a traditional Indian account book. I built Bahi Atlas after moving from Siliguri to Delhi for college. I wanted to see what was left after rent, metro rides, and meals before deciding what to spend next.</p>
    <details class="motion-note"><summary>Watch the design reference</summary><video controls playsinline muted preload="none" poster="/media/scene-poster.webp" aria-label="Motion design reference showing sliding editorial layouts" src="/media/design-scene.mp4"></video></details></div>
  </section></main>
  <footer class="wrap"><a class="brand" href="/">${brand}</a><a href="#developer">Meet the developer ↑</a></footer></div>`;
}
