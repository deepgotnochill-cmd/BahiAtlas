import type { Metadata } from "next";
import "./globals.css";
import "../public/theme.css";
import "../public/edition.css";
export const metadata: Metadata = { title: { default: "Bahi Atlas — Your money, in focus.", template: "%s · Bahi Atlas" }, description: "A private INR expense workspace for transactions, budgets, recurring payments and spending insights.", icons: { icon: "/icon.svg" } };
export default function Layout({ children }: {
    children: React.ReactNode;
}) { return <html lang="en-IN"><body>{children}</body></html>; }
