import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { readLedger } from "@/lib/ledger";
import { paths } from "@/lib/finance";
import { PrivateWorkspace } from "@/components/private-workspace";
export const dynamic = "force-dynamic";
export default async function Page({ params }: {
    params: Promise<{
        section: string;
    }>;
}) {
    const { section } = await params;
    if (!paths.includes("/" + section))
        notFound();
    const s = await getServerSession(authOptions);
    if (!s?.user.id)
        redirect("/signin");
    return <PrivateWorkspace initial={await readLedger(s.user.id)} section={section}/>;
}
