"use client";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Workspace } from "./workspace";
import type { Ledger } from "@/lib/finance";
import type { Mutation } from "@/lib/validation";
export function PrivateWorkspace({ initial, section }: {
    initial: Ledger;
    section: string;
}) {
    const router = useRouter();
    async function save(change: Mutation) {
        const r = await fetch("/api/ledger", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change) });
        if (!r.ok) {
            if (r.status === 401)
                location.assign("/signin");
            throw Error((await r.json()).error ?? "Could not save.");
        }
        const fresh = await fetch("/api/ledger", { cache: "no-store" });
        if (!fresh.ok) {
            location.reload();
            throw Error("Saved. Reloading your ledger.");
        }
        return await fresh.json() as Ledger;
    }
    return <Workspace key={section} initial={initial} section={section} navigate={s => router.push("/" + s)} save={save} leave={() => void signOut({ callbackUrl: "/" })}/>;
}
