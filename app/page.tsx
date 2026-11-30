import { landing } from "@/lib/landing";
export default function Home() { return <div dangerouslySetInnerHTML={{ __html: landing() }}/>; }
