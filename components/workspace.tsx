"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LayoutDashboard, Rows3, ChartNoAxesColumn, Banknote, Repeat2, Settings, LogOut, Plus, Pencil, Trash2, Download, ReceiptText } from "lucide-react";
import { today, money, report, previewPurchase, monthName, csv, sections, paths, categories, type Ledger, type Expense } from "@/lib/finance";
import type { Mutation } from "@/lib/validation";
import { EditorDialog, type Editor } from "./editor";
import {Monthbook} from "./monthbook";
import { Charts } from "./charts";
import { Button } from "./ui/button";
const icons = [LayoutDashboard, Rows3, ChartNoAxesColumn, Banknote, Repeat2, Settings];
function download(rows: Expense[], month: string) {
    const url = URL.createObjectURL(new Blob([csv(rows)], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "Bahi-Atlas-" + month + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Table({ rows, edit, remove }: {
    rows: Expense[];
    edit: (e: Expense) => void;
    remove: (e: Expense) => void;
}) {
    if (!rows.length)
        return <p className="empty">No matching expenses. Add an expense or change the filters.</p>;
    return <div className="table-scroll"><table className="table"><thead><tr>{["Transaction", "Category", "Date", "Payment", "Amount", "Actions"].map(c => <th key={c} className={c === "Amount" ? "amount" : ""}>{c}</th>)}</tr></thead><tbody>{rows.map(e => <tr key={e.id}><td><div className="tx-title"><span className="cat-icon"><ReceiptText size={15}/></span><div className="title-cell">{e.title}{e.location && <small>{e.location}</small>}</div></div></td><td>{e.category}</td><td>{e.date}</td><td>{e.payment}</td><td className="amount">{money(e.amount)}</td><td><button aria-label={"View or edit " + e.title} className="icon-btn" onClick={() => edit(e)}><Pencil /></button><button aria-label={"Delete " + e.title} className="icon-btn" onClick={() => remove(e)}><Trash2 /></button></td></tr>)}</tbody></table></div>;
}
export function Workspace({ initial, section, navigate, save, leave }: {
    initial: Ledger;
    section: string;
    navigate: (section: string) => void;
    save: (m: Mutation) => Promise<Ledger>;
    leave: () => void;
}) {
    const [data, setData] = useState(initial), [month, setMonth] = useState(today().slice(0, 7)), [editor, setEditor] = useState<Editor | null>(null), [query, setQuery] = useState(""), [category, setCategory] = useState("All"), [notice, setNotice] = useState(""), [profileBusy, setProfileBusy] = useState(false);
    const [trial, setTrial] = useState("");
    const reduced = useReducedMotion(), r = report(data, month), index = paths.indexOf("/" + section), label = sections[index];
    const list = r.rows.filter(e => (category === "All" || e.category === category) && [e.title, e.category, e.location, e.note, e.payment].join(" ").toLowerCase().includes(query.toLowerCase()));
    async function persist(m: Mutation) { setData(await save(m)); setNotice("Changes saved."); }
    function remove(title: string, change: Mutation) { setEditor({ kind: "remove", label: title, change }); }
    const table = (rows: Expense[]) => <Table rows={rows} edit={row => setEditor({ kind: "expense", row })} remove={row => remove(row.title, { kind: "deleteExpense", id: row.id })}/>;
    const top = r.groups[0], over = r.comparison.filter(c => c.actual > c.limit);
    const insights = <section className="panel"><div className="panel-head"><h2>Spending insights</h2></div><div className="tiles">{[
            ["Top category", top?.name ?? "No spending", top ? money(top.value) + " this month" : "Add your first expense"],
            ["Budget alerts", over.length ? over.length + " exceeded" : r.comparison.length ? "Within budget" : "No limits set", over.length ? over.map(x => x.name).join(", ") : "Monthly and category limits"],
            ["Today / last 7 days", money(r.todaySpend) + " / " + money(r.weekSpend), "Across all categories"],
            ["Month-end estimate", money(r.estimated), "Based on spending pace"]
        ].map(([title, v, info]) => <div className="tile" key={title}><h3>{title}</h3><strong>{v}</strong><small>{info}</small></div>)}</div></section>;
    return <div className="shell"><aside className="sidebar"><a className="brand" href="/"><img src="/icon.svg" alt=""/>Bahi <span>Atlas</span></a><div className="kicker nav-section">Workspace</div><nav className="side-nav">{sections.map((s, i) => { const I = icons[i]; return <a key={s} href={paths[i]} aria-current={i === index ? "page" : undefined}><I />{s}</a>; })}</nav><div className="sidebar-bottom"><button className="nav-exit" onClick={leave}><LogOut />Sign out</button><div className="userchip"><span className="avatar">{data.name.slice(0, 1).toUpperCase()}</span><div><strong>{data.name}</strong><small>Private workspace</small></div></div></div></aside>
 <div className="mainwrap"><header className="appbar"><span className="crumb">Workspace &nbsp; / &nbsp; {label}</span><a href="/" className="mobile-brand"><img src="/icon.svg" alt=""/>Bahi Atlas</a><select className="mobile-nav" aria-label="Navigate workspace" value={section} onChange={e => navigate(e.target.value)}>{sections.map((s, i) => <option value={paths[i].slice(1)} key={s}>{s}</option>)}</select><small>INR · India</small></header>
 <motion.main className="page" initial={reduced ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .2 }}><div className="pagetitle"><div><div className="eyebrow">{section === "settings" ? "Private workspace" : monthName(month)}</div><h1>{section === "dashboard" ? "Spending overview" : label}</h1></div><div className="actions">{!["settings", "recurring"].includes(section) && <input aria-label="Report month" type="month" className="month" value={month} onChange={e => { if (/^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value))
        setMonth(e.target.value); }}/>}{section !== "settings" && <Button onClick={() => setEditor({ kind: section === "budgets" ? "budget" : section === "recurring" ? "rule" : "expense" })}><Plus size={16}/>{section === "budgets" ? "Set budget" : section === "recurring" ? "Add recurring" : "Add expense"}</Button>}</div></div>
 {notice && <div className="notice" role="status">{notice}</div>}
 {section==="dashboard" && !data.expenses.length && <section className="first-entry"><div><div className="eyebrow">Getting started</div><h2>Your first expense.</h2><p>Log a payment to see your spending by category and month.</p><Button onClick={()=>setEditor({kind:"expense"})}>Record a payment</Button></div><img className="entry-mark" src="/icon.svg" alt=""/></section>}
 {section === "dashboard" && r.plan && <section className="panel rehearsal">
   <div><h2>Before I spend</h2>{r.budget ? <p>{money(r.plan.reserved)} set aside for scheduled bills. {r.plan.days} {r.plan.days === 1 ? "day" : "days"} left including today.</p> : <p>Set an overall monthly budget to see how a purchase changes what you can spend each day.</p>}</div>
   {r.budget ? <div className="trial"><label>Possible purchase (₹)<input inputMode="decimal" placeholder="0.00" value={trial} onChange={e => setTrial(e.target.value)} /></label><output aria-live="polite">{previewPurchase(r.budget - r.total - r.plan.reserved, r.plan.days, trial)}</output><small>Preview only · your ledger stays as recorded</small></div> : <Button variant="secondary" onClick={() => setEditor({kind:"budget"})}>Set monthly budget</Button>}
 </section>}
 {["dashboard","analytics"].includes(section) && <Monthbook data={data} month={month}/>}
 {["dashboard", "analytics"].includes(section) && <><div className="metrics">{[["Total spent", money(r.total), r.rows.length + " transactions"], ["Monthly budget", r.budget ? money(r.budget) : "Unset", "Overall spending limit"], ["Remaining", r.budget ? money(r.budget - r.total) : "—", r.budget ? "After recorded expenses" : "Set a monthly budget"]].map(([k, v, d]) => <div key={k} className="metric"><div className="kicker">{k}</div><b>{v}</b><small>{d}</small></div>)}</div>{(data.expenses.length>0||section==="analytics")&&<Charts r={r} extended={section === "analytics"}/>}{section === "dashboard" && <section className="panel"><div className="panel-head"><h2>Recent transactions</h2><button className="btn ghost sm" onClick={() => navigate("transactions")}>View all</button></div>{table(r.rows.slice(0, 5))}</section>}{(data.expenses.length>0||section==="analytics")&&insights}</>}
 {section === "transactions" && <section className="panel"><div className="panel-head"><h2>{list.length} transactions</h2><Button variant="secondary" onClick={() => download(list, month)}><Download size={15}/>Export CSV</Button></div><div className="filters"><input aria-label="Search transactions" placeholder="Search title, note, or location" value={query} onChange={e => setQuery(e.target.value)}/><select aria-label="Category filter" value={category} onChange={e => setCategory(e.target.value)}><option value="All">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select></div>{table(list)}</section>}
 {section === "budgets" && <section className="panel"><div className="panel-head"><h2>Monthly limits</h2><small>Spent / limit</small></div>{r.comparison.length ? r.comparison.map(b => { const row = data.budgets.find(v => v.month === month && v.category === b.name)!; return <div key={b.name} className={"budget-row " + (b.actual > b.limit ? "bad" : "")}><b>{b.name}</b><div className="meters"><span style={{ width: Math.min(100, b.actual / b.limit * 100) + "%" }}/></div><span>{money(b.actual)} / {money(b.limit)}</span><div><button aria-label={"Edit " + b.name + " limit"} className="icon-btn" onClick={() => setEditor({ kind: "budget", row })}><Pencil /></button><button aria-label={"Delete " + b.name + " limit"} className="icon-btn" onClick={() => remove(b.name + " budget", { kind: "deleteBudget", id: row.id })}><Trash2 /></button></div></div>; }) : <p className="empty">Set your first monthly limit or choose a category budget.</p>}</section>}
 {section === "recurring" && <section className="panel"><div className="panel-head"><h2>Payment schedule</h2><small>Due entries post on workspace access</small></div>{data.rules.length ? <div className="table-scroll"><table className="table"><thead><tr>{["Payment", "Frequency", "Next due", "Amount", "Actions"].map(c => <th key={c}>{c}</th>)}</tr></thead><tbody>{data.rules.map(v => <tr key={v.id}><td>{v.title}<small className="block">{v.category} · {v.payment}</small></td><td>{v.cadence}</td><td>{v.nextDate}</td><td>{money(v.amount)}</td><td><button className="icon-btn" aria-label={"Edit " + v.title} onClick={() => setEditor({ kind: "rule", row: v })}><Pencil /></button><button className="icon-btn" aria-label={"Delete " + v.title} onClick={() => remove(v.title + " schedule", { kind: "deleteRule", id: v.id })}><Trash2 /></button></td></tr>)}</tbody></table></div> : <p className="empty">Add a weekly or monthly payment to start your schedule.</p>}</section>}
 {section === "settings" && <section className="panel settings"><div className="panel-head"><h2>Profile</h2></div><form onSubmit={async (e) => { e.preventDefault(); const name = String(new FormData(e.currentTarget).get("name")).trim(); setProfileBusy(true); try {
        await persist({ kind: "profile", data: { name } });
    }
    catch (err) {
        setNotice(err instanceof Error ? err.message : "Could not update profile.");
    }
    finally {
        setProfileBusy(false);
    } }}><label>Display name<input required maxLength={60} name="name" defaultValue={data.name}/></label><label>Email<input value={data.email} readOnly/></label><small>Currency · Indian rupee (INR)<br />Calendar · Asia/Kolkata</small><Button disabled={profileBusy}>Save profile</Button><Button type="button" variant="secondary" onClick={leave}>Sign out</Button></form></section>}
 </motion.main></div>{editor && <EditorDialog editor={editor} month={month} close={() => setEditor(null)} save={persist}/>}</div>;
}
