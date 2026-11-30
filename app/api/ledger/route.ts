import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readLedger, change } from "@/lib/ledger";
import { mutation } from "@/lib/validation";
import { Prisma } from "@prisma/client";
export const dynamic = "force-dynamic";
export async function GET() { const s = await getServerSession(authOptions); if (!s?.user.id)
    return Response.json({ error: "Sign in required." }, { status: 401 }); return Response.json(await readLedger(s.user.id), { headers: { "Cache-Control": "private, no-store" } }); }
export async function POST(req: Request) {
    if (req.headers.get("origin") !== new URL(process.env.NEXTAUTH_URL ?? req.url).origin)
        return Response.json({ error: "Invalid origin." }, { status: 403 });
    const s = await getServerSession(authOptions);
    if (!s?.user.id)
        return Response.json({ error: "Sign in required." }, { status: 401 });
    const parsed = mutation.safeParse(await req.json().catch(() => null));
    if (!parsed.success)
        return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    try {
        await change(s.user.id, parsed.data);
    }
    catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025")
            return Response.json({ error: "This record no longer exists." }, { status: 404 });
        throw e;
    }
    return Response.json({ ok: true });
}
