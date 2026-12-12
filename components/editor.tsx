"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { amountInPaise, categories, payments, today, type Expense, type Rule, type Budget } from "@/lib/finance";
import { mutation, type Mutation } from "@/lib/validation";
import { Button } from "./ui/button";
export type Editor = {
    kind: "expense";
    row?: Expense;
} | {
    kind: "rule";
    row?: Rule;
} | {
    kind: "budget";
    row?: Budget;
} | {
    kind: "remove";
    label: string;
    change: Mutation;
};
export function EditorDialog({ editor, month, close, save }: {
    editor: Editor;
    month: string;
    close: () => void;
    save: (m: Mutation) => Promise<void>;
}) {
    const [busy, setBusy] = useState(false), [error, setError] = useState("");
    const row = editor.kind !== "remove" ? editor.row : undefined;
    const title = editor.kind === "remove" ? "Delete " + editor.label + "?" : (row ? "Edit " : "Add ") + ({ expense: "expense", rule: "recurring expense", budget: "budget" }[editor.kind]);
    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (busy)
            return;
        setBusy(true);
        setError("");
        const f = new FormData(e.currentTarget);
        const get = (k: string) => String(f.get(k) ?? "").trim();
        try {
            let m: Mutation;
            if (editor.kind === "remove")
                m = editor.change;
            else {
                const amount = amountInPaise(get("amount"));
                const data = { title: get("title"), category: get("category"), payment: get("payment"), amount };
                const raw = editor.kind === "expense" ? { kind: "expense", id: row?.id, data: { ...data, date: get("date"), note: get("note"), location: get("location") } } : editor.kind === "rule" ? { kind: "rule", id: row?.id, data: { ...data, nextDate: get("nextDate"), cadence: get("cadence") } } : { kind: "budget", data: { amount, category: editor.row?.category ?? get("category"), month } };
                m = mutation.parse(raw);
            }
            await save(m);
            close();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Could not save. Please retry.");
        }
        finally {
            setBusy(false);
        }
    }
    return <Dialog.Root open onOpenChange={v => { if (!v && !busy)
        close(); }}><Dialog.Portal><Dialog.Overlay className="veil"/><Dialog.Content className="modal" onEscapeKeyDown={e => { if (busy)
        e.preventDefault(); }} onInteractOutside={e => { if (busy)
        e.preventDefault(); }}><div className="panel-head"><Dialog.Title>{title}</Dialog.Title><button disabled={busy} className="icon-btn" onClick={close} aria-label="Close"><X aria-hidden="true" /></button></div><Dialog.Description className="modal-description">{editor.kind === "remove" ? "This removes the selected record from your workspace." : editor.kind === "budget" ? "Spending limit for " + month + "." : editor.kind === "rule" ? "Due entries are recorded automatically when you open your workspace." : "Record the details of this payment."}</Dialog.Description>
 <form onSubmit={onSubmit}>{editor.kind !== "remove" && <div className="form-grid">
 {editor.kind !== "budget" && <label className="full">Title<input name="title" defaultValue={editor.row?.title} required maxLength={100} placeholder="e.g. Metro recharge"/></label>}
 <label>Amount (₹)<input required name="amount" type="number" inputMode="decimal" step="0.01" min="0.01" max="21474836.47" defaultValue={row ? (row.amount / 100).toFixed(2) : ""} placeholder="0.00"/></label>
 <label>Category<select name="category" defaultValue={row?.category ?? (editor.kind === "budget" ? "Overall" : "Food")} disabled={editor.kind === "budget" && !!row}>{(editor.kind === "budget" ? ["Overall", ...categories] : categories).map(c => <option key={c}>{c}</option>)}</select></label>
 {editor.kind !== "budget" && <label>Payment method<select name="payment" defaultValue={editor.row?.payment}>{payments.map(p => <option key={p}>{p}</option>)}</select></label>}
 {editor.kind === "expense" && <><label>Date<input type="date" required name="date" defaultValue={editor.row?.date ?? (today().startsWith(month) ? today() : month + "-01")}/></label><label className="full">Location <input name="location" maxLength={100} defaultValue={editor.row?.location} placeholder="Optional"/></label><label className="full">Note<textarea name="note" maxLength={600} defaultValue={editor.row?.note} placeholder="Optional"/></label></>}
 {editor.kind === "rule" && <><label>Frequency<select name="cadence" defaultValue={editor.row?.cadence}><option>Monthly</option><option>Weekly</option></select></label><label className="full">Next payment<input type="date" min="2000-01-01" name="nextDate" required defaultValue={editor.row?.nextDate ?? today()}/></label></>}
 </div>}{error && <div role="alert" className="error">{error}</div>}<div className="form-foot"><Button type="button" variant="ghost" onClick={close} disabled={busy}>Cancel</Button><Button variant={editor.kind === "remove" ? "danger" : "primary"} disabled={busy}>{busy ? "Saving…" : editor.kind === "remove" ? "Delete" : "Save"}</Button></div></form></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
