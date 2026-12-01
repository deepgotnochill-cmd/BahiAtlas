import Script from "next/script";
import { landing } from "@/lib/landing";

export default function Home() {
  return <><div dangerouslySetInnerHTML={{ __html: landing() }} /><Script src="/ledger-leaves.js" strategy="afterInteractive" /></>;
}
