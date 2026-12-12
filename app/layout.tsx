import type { Metadata } from "next";
import { Cinzel, Inter, Marcellus } from "next/font/google";
import "./tailwind.css";
import "../public/theme.css";
import "../public/edition.css";
import "./globals.css";

const display = Cinzel({ subsets: ["latin"], weight: ["400", "600"], variable: "--cinzel", adjustFontFallback: false });
const copy = Marcellus({ subsets: ["latin"], weight: "400", variable: "--marcellus", adjustFontFallback: false });
const body = Inter({ subsets: ["latin"], variable: "--inter", adjustFontFallback: false });

export const metadata: Metadata = { title: { default: "Bahi Atlas — Your money, in focus.", template: "%s · Bahi Atlas" }, description: "A private INR expense workspace for transactions, budgets, recurring payments and spending insights.", icons: { icon: "/icon.svg" } };
export default function Layout({ children }: {
    children: React.ReactNode;
}) { return <html lang="en-IN" className={[display.variable, copy.variable, body.variable].join(" ")}><body><img className="heritage" src="/media/battle.webp" alt="" aria-hidden="true"/>{children}</body></html>; }
