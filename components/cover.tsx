import { Fragment, type ReactNode, type ElementType } from "react";
import { collection, editions, features, layers } from "../lib/landing.ts";

type CoverProps = {
  Link?: ElementType;
  workspace: string;
  local?: boolean;
  full?: boolean;
  onEdition?: (full: boolean) => void;
};

function destination({local, workspace}: CoverProps, name: string) {
  if (!local) return "/" + name;
  return (workspace === "#dashboard" ? "" : workspace) + "#" + name;
}

function Mark() {
  return <span className="atlas-mark">Bahi Atlas
    <svg aria-hidden="true" viewBox="0 0 170 12" fill="none" stroke="currentColor">
      <path d="M1 6h67l6-4 6 4-6 4-6-4m34 0h67m-67 0-6-4-6 4 6 4zM4 3l4 3-4 3m162-6-4 3 4 3"/>
      <path d="M85 1l5 5-5 5-5-5z" fill="currentColor"/>
    </svg>
  </span>;
}

function Header(props: CoverProps) {
  return <header className="topbar">
    <nav aria-label="Main navigation" className="wrap split-nav">
      <div><a href="#cover">Home</a><a href={props.workspace}>Ledger</a>
        <a href={destination(props,"analytics")}>Analytics</a></div>
      <a className="masthead" href="#cover"><Mark/></a>
      <div><a href={destination(props,"budgets")}>Budgets</a>
        <a href={destination(props,"recurring")}>Recurring</a><a href="#editions">Editions</a></div>
    </nav>
  </header>;
}

function Dock(props: CoverProps) {
  const actions = [
    ["Open ledger", props.workspace, "indigo-bahi"],
    ["Before I spend", "#slip-balance", "dinar"],
    ["Analytics", destination(props,"analytics"), "chola"],
    ["Budgets", destination(props,"budgets"), "sanchi"],
    ["Full-stack", "#editions", "mewar"]
  ];
  return <nav className="dock" aria-label="Quick actions">
    {actions.map(([label, href, plate], i) =>
      <a key={label} href={href} data-full-link={i === 4 ? "" : undefined}
        onClick={i === 4 ? () => props.onEdition?.(true) : undefined}>
        <img src={"/media/" + plate + ".webp"} alt=""/>
        <span aria-hidden="true">Open ↗</span><strong>{label}</strong>
      </a>)}
  </nav>;
}

function LiveFigures() {
  return <dl className="figures" aria-label="Current month preview">
    {[["days","Days left"],["daily","Safe / day"],["total","Recorded"],["reserved","Reserved"]].map(([key,label]) =>
      <div key={key}><dt>{label}</dt><dd data-figure={key}>—</dd></div>)}
  </dl>;
}

function Leaf({id, children}: {id: string; children: ReactNode}) {
  return <section className="leaf wrap" id={id} aria-labelledby={id + "-title"}>{children}</section>;
}

function Slip({workspace}: CoverProps) {
  return <div className="deskbook">
    <div data-book=""/>
    <section className="slip" aria-labelledby="slip-title">
      <div className="eyebrow">Spending slip / INR</div>
      <h2 id="slip-title">Before I spend</h2>
      <label>Left this month (₹)<input inputMode="decimal" id="slip-balance" data-balance="" placeholder="0.00" autoComplete="off"/></label>
      <label>Possible purchase (₹)<input inputMode="decimal" data-price="" placeholder="0.00" autoComplete="off"/></label>
      <div className="dial"/><output aria-live="polite"/>
      <label className="opt"><input type="checkbox" data-load="" data-path={workspace}/> Use this browser’s spending, budget and bills</label>
      <small>Preview only. A typed balance replaces the remaining budget.</small>
    </section>
  </div>;
}

function Gallery() {
  return <fieldset className="folio">
    <legend className="visually-hidden">Select a work for the cover</legend>
    {collection.map(([id, name, credit, source, license], i) => <Fragment key={id}>
      <label className="arch" title={name}>
        <input className="visually-hidden" type="radio" name="plate" aria-label={name} defaultChecked={i === 0}/>
        <img src={"/media/" + id + ".webp"} loading="lazy" alt=""/>
      </label>
      <div className={"scene scene-" + id}><img src={"/media/" + id + ".webp"} loading="lazy" alt={name}/></div>
      <div className="imprint">
        <a href={"https://commons.wikimedia.org/wiki/File:" + source}>{name} ↗</a>
        <small>{credit}{license && <> · <a href={"https://creativecommons.org/licenses/" + license + "/"}>CC {license.replace("/", " ").toUpperCase()}</a> · Cropped</>}</small>
      </div>
    </Fragment>)}
  </fieldset>;
}

function Editions({local, workspace, full, onEdition, Link = "a"}: CoverProps) {
  return <div>
    <div className="switch" role="group" aria-label="Choose an edition">
      {editions.map((label, i) => <button type="button" key={label} aria-pressed={!!full === !!i}
        onClick={() => onEdition?.(!!i)}>{label}</button>)}
      <div aria-hidden="true">{editions.map(label => <span key={label}>{label}</span>)}</div>
    </div>
    <div className="edition-copy" aria-live="polite">
      <article hidden={!!full}>
        <p>Keep a ledger in this browser without an account. Export your transactions as CSV before clearing site data.</p>
        <a className="textlink" href={workspace}>Open Browser Edition →</a>
      </article>
      <article hidden={!full}>
        <p>Sign in to use one ledger across devices. Your browser ledger stays separate.</p>
        {local ? <a className="textlink" href="#docs">See how to run the server →</a> :
          <><Link className="textlink" href="/signin">Sign in →</Link> · <Link className="textlink" href="/signup">Create an account →</Link></>}
      </article>
    </div>
  </div>;
}

export function Cover(props: CoverProps) {
  const {workspace, full} = props;
  const route = (name: string) => destination(props, name);
  return <>
    <Header {...props}/>
    <main>
      <Leaf id="cover">
        <div className="intro">
          <div className="eyebrow">Personal ledger · <span data-month=""/></div>
          <h1 id="cover-title">Your month,<br/> in rupees.</h1>
          <p>After PG rent and the metro recharge, how much can you spend today? Try a purchase before you pay by UPI.</p>
        </div>
        <LiveFigures/>
        <Slip {...props}/>
        <Dock {...props}/>
      </Leaf>
      <Leaf id="features">
        <h2 id="features-title">Money, with <em>meaning.</em></h2>
        <ol className="entries">{features.map(({title, text, route: name}, i) =>
          <li key={name}><a href={route(name)}>
            <span aria-hidden="true">0{i+1}</span><div><h3>{title}</h3><p>{text}</p></div><span aria-hidden="true">↗</span>
          </a></li>)}</ol>
      </Leaf>
      <Leaf id="name">
        <div><h2 id="name-title">The Bahi</h2>
          <p>A cloth cover, a length of thread and a line for each payment. A <i>bahi-khata</i> keeps the small details close, from the tea after class to the rent you paid on Friday.</p></div>
        <div><h2>The Atlas</h2>
          <p>Step back from a single entry. See how a week of metro rides adds up, when the next bill falls due and how far your pocket money can take you.</p></div>
      </Leaf>
      <Leaf id="experience">
        <h2 id="experience-title">Inside the ledger</h2>
        <div className="showcase">
          <article><div><span className="eyebrow">Plate I · The collection</span><h3>Choose a cover</h3>
            <p>Explore seven works from Indian history. Select a detail to see the plate and its source.</p></div>
            <Gallery/></article>
          <article><div><span className="eyebrow">Plate II · Analytics</span><h3>Where it went</h3>
            <p>See the categories that took the largest share this month.</p><a className="textlink" href={route("analytics")}>Open analytics →</a></div>
            <div className="specimen"><img src="/media/krishna.webp" loading="lazy" alt=""/>
              <dl data-preview="groups" aria-label="Largest categories this month"/></div></article>
          <article><div><span className="eyebrow">Plate III · Budgets</span><h3>What remains</h3>
            <p>Compare your monthly limit with recorded payments and the bills still to come.</p><a className="textlink" href={route("budgets")}>Open budgets →</a></div>
            <div className="specimen"><img src="/media/battle.webp" loading="lazy" alt=""/>
              <dl data-preview="budget" aria-label="Current month budget"/></div></article>
        </div>
      </Leaf>
      <Leaf id="editions"><h2 id="editions-title">Where will you keep your ledger?</h2><Editions {...props}/></Leaf>
      <Leaf id="faq">
        <h2 id="faq-title">Questions about your bahi</h2>
        <div className="answers">
          {[
            ["What does Safe / day include?", "We set aside upcoming bills and the purchase you are trying, then divide the balance by the days left, including today. The result rounds down to the nearest paise."],
            ["Why does the cover start empty?", "Your transactions stay out of view until you select the browser ledger on the slip. A new ledger has no sample payments or budgets."],
            ["Will a preview record a UPI payment?", "No. Open the ledger and add the payment after you make it. Typing on the slip never changes your records."],
            ["Can I move between devices?", "Browser Edition keeps data in this browser profile. Export your transactions as CSV before clearing it. The Full-Stack Edition uses a separate account for access across devices."]
          ].map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </Leaf>
      <Leaf id="technology">
        <h2 id="technology-title">Follow a transaction</h2>
        <div><p data-flow-title="">{editions[Number(!!full)]} · follow a transaction</p>
          {layers.map(([name, detail], i) => <details key={name + full} data-layer={i} hidden={i !== 0 && (full ? i > 4 : i < 5)}>
            <summary>{name}</summary><p>{detail}</p></details>)}
        </div>
      </Leaf>
      <Leaf id="docs">
        <h2 id="docs-title">Developer docs</h2>
        <div>{["Architecture", "Privacy", "Deployment"].map(name =>
          <a className="doc" key={name} href={"https://github.com/deepgotnochill-cmd/BahiAtlas/blob/main/docs/" + name.toUpperCase() + ".md"}>{name} ↗</a>)}</div>
      </Leaf>
    </main>
    <footer className="wrap" id="developer">
      <Mark/>
      <nav aria-label="Further reading">
        {[
          ["Source code","https://github.com/deepgotnochill-cmd/BahiAtlas","M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18"],
          ["Documentation","#docs","M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zM12 6v15"],
          ["Back to top","#cover","M12 21V3M4 11l8-8 8 8"]
        ].map(([label,href,path]) => <a key={href} href={href} aria-label={label} title={label}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={path}/></svg>
        </a>)}
      </nav>
      <small>Built by <a href="https://github.com/deepgotnochill-cmd">Deep Datta Chaudhury</a> · Siliguri to Delhi</small>
    </footer>
  </>;
}
