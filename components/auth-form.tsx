"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { Button } from "./ui/button";
export function AuthForm({ register = false }: {
    register?: boolean;
}) {
    const [error, setError] = useState(""), [busy, setBusy] = useState(false);
    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setBusy(true);
        const values = Object.fromEntries(new FormData(e.currentTarget));
        try {
            if (register) {
                const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
                if (!r.ok)
                    throw Error((await r.json()).error ?? "Could not create account.");
            }
            const result = await signIn("credentials", { email: values.email, password: values.password, redirect: false });
            if (!result?.ok)
                throw Error(register ? "Unable to sign in with those details. If you already have an account, use your existing password." : "Check your email and password, or try again later.");
            location.assign("/dashboard");
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Please try again.");
        }
        finally {
            setBusy(false);
        }
    }
    return <main className="auth-layout"><div className="auth-visual"><Link href="/" className="brand"><img src="/icon.svg" alt=""/>Bahi <span>Atlas</span></Link><div><div className="eyebrow">Personal expense tracker</div><h1>Your money,<br /><em>in focus.</em></h1><img src="/media/indigo-bahi.webp" alt="Indigo cloth-bound Bahi Atlas ledger"/></div></div><section className="auth-form"><Link href="/" className="eyebrow">Bahi Atlas</Link><h1>{register ? "Create your workspace" : "Welcome back"}</h1><p>{register ? "Start with an empty, private ledger." : "Sign in to your private workspace."}</p><form onSubmit={submit}>{register && <label>Name<input name="name" autoComplete="name" maxLength={60} required/></label>}<label>Email<input name="email" type="email" autoComplete="email" required maxLength={254}/></label><label>Password<input name="password" type="password" minLength={register ? 12 : 1} maxLength={128} autoComplete={register ? "new-password" : "current-password"} required/></label>{register && <small>Use at least 12 characters.</small>}{error && <p className="error" role="alert">{error}</p>}<Button disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"}</Button></form><p>{register ? "Already registered? " : "New here? "}<Link href={register ? "/signin" : "/signup"}>{register ? "Sign in" : "Create an account"}</Link></p><Link className="textlink" href="/demo">Open a browser ledger</Link></section></main>;
}
