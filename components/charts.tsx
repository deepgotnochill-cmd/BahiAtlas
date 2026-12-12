"use client";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, BarChart, Bar, Legend } from "recharts";
import { motion, useReducedMotion } from "framer-motion";
import { money, report } from "@/lib/finance";
type Report = ReturnType<typeof report>;
function ActivePoint({cx,cy}:{cx?:number;cy?:number}){
    return <g pointerEvents="none">
        <line x1={54} x2="98%" y1={cy} y2={cy} stroke="#C59B43" strokeDasharray="4 4"/>
        <circle cx={cx} cy={cy} r={5} fill="#C59B43" stroke="#FAF6EE"/>
    </g>;
}
const grid = { stroke: "#3f3c62", strokeDasharray: "3 5", vertical: false };
const axis = { tick: { fill: "#c8c1d7", fontSize: 12 }, tickLine: false, axisLine: false };
const fmt = (v: unknown) => money(Number(v));
const tooltip = { backgroundColor: "#232141", border: "1px solid #66638a", borderRadius: 7, color: "#fff4df" };
function Panel({ title, children, info }: {
    title: string;
    children: React.ReactNode;
    info: string;
}) { const reduced=useReducedMotion(); return <motion.section initial={reduced?false:{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}} transition={{duration:reduced?0:.45}} className="panel"><div className="panel-head"><h2>{title}</h2><small>{info}</small></div>{children}</motion.section>; }
export function Charts({ r, extended = false }: {
    r: Report;
    extended?: boolean;
}) {
    const motionAllowed = useReducedMotion() === false;
    return <><div className="chart-grid"><Panel title="Spending trend" info="Last 6 months"><div className="chart" role="img" aria-label={r.trend.map(t => t.name + " " + money(t.value)).join(", ")}><ResponsiveContainer width="100%" height="100%"><AreaChart data={r.trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}><defs><linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#a4acee" stopOpacity={.28}/><stop offset="1" stopColor="#a4acee" stopOpacity={0}/></linearGradient></defs><CartesianGrid {...grid}/><XAxis dataKey="name" {...axis}/><YAxis {...axis} width={54} tickFormatter={v => "₹" + Number(v / 100).toLocaleString("en-IN", { notation: "compact" })}/><Tooltip cursor={{stroke:"#C59B43",strokeDasharray:"4 4"}} formatter={fmt} contentStyle={tooltip}/><Area activeDot={<ActivePoint/>} type="monotone" dataKey="value" name="Spent" stroke="#a4acee" strokeWidth={2.5} fill="url(#trend-fill)" isAnimationActive={motionAllowed} animationDuration={520}/></AreaChart></ResponsiveContainer></div></Panel><Panel title="Category breakdown" info="Selected month">{r.groups.length ? <><div style={{ height: 142 }} aria-hidden><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={r.groups} dataKey="value" nameKey="name" innerRadius={38} outerRadius={63} paddingAngle={2} stroke="none" isAnimationActive={motionAllowed} animationDuration={520}>{r.groups.map(g => <Cell key={g.name} fill={g.color}/>)}</Pie><Tooltip cursor={{stroke:"#C59B43",strokeDasharray:"4 4",fill:"#C59B431A"}} formatter={fmt} contentStyle={tooltip}/></PieChart></ResponsiveContainer></div>{r.groups.map(g => <div key={g.name} className="key"><span><i style={{ background: g.color }}/>{g.name}</span><span>{money(g.value)}</span></div>)}</> : <p className="empty">Add an expense to see your category breakdown.</p>}</Panel></div>
 {extended && <div className="chart-grid"><Panel title="Weekly spend" info="Seven-day blocks from the 1st"><div className="chart" aria-label={r.weeks.map(w => w.name + " " + money(w.value)).join(", ")}><ResponsiveContainer width="100%" height="100%"><BarChart data={r.weeks}><CartesianGrid {...grid}/><XAxis {...axis} dataKey="name"/><YAxis {...axis} width={54} tickFormatter={v => money(v)}/><Tooltip cursor={{stroke:"#C59B43",strokeDasharray:"4 4",fill:"#C59B431A"}} formatter={fmt} contentStyle={tooltip}/><Bar dataKey="value" name="Spent" fill="#94cabd" radius={[4, 4, 0, 0]} isAnimationActive={motionAllowed} animationDuration={520}/></BarChart></ResponsiveContainer></div></Panel><Panel title="Budget vs actual" info="Selected month">{r.comparison.length ? <div style={{ height: Math.max(215, r.comparison.length * 47) }} aria-label={r.comparison.map(b => b.name + " budget " + money(b.limit) + " actual " + money(b.actual)).join(", ")}><ResponsiveContainer width="100%" height="100%"><BarChart data={r.comparison} layout="vertical"><CartesianGrid {...grid}/><XAxis type="number" {...axis} tickFormatter={v => money(v)}/><YAxis type="category" width={76} dataKey="name" {...axis}/><Tooltip cursor={{stroke:"#C59B43",strokeDasharray:"4 4",fill:"#C59B431A"}} formatter={fmt} contentStyle={tooltip}/><Legend /><Bar name="Budget" dataKey="limit" fill="#aaa3e1" isAnimationActive={motionAllowed} animationDuration={520}/><Bar name="Actual" dataKey="actual" fill="#edb963" isAnimationActive={motionAllowed} animationDuration={520}/></BarChart></ResponsiveContainer></div> : <p className="empty">Set a monthly or category budget to compare your spending.</p>}</Panel></div>}</>;
}
