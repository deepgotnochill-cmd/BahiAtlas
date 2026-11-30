import { db } from "@/lib/db";
import { allowed, allowSource } from "@/lib/auth";
import { signup } from "@/lib/validation";
import { hashPassword } from "@/lib/password";
import { Prisma } from "@prisma/client";
export async function POST(request: Request) {
    if (request.headers.get("origin") !== new URL(process.env.NEXTAUTH_URL ?? request.url).origin)
        return Response.json({ error: "Invalid origin." }, { status: 403 });
    const result = signup.safeParse(await request.json().catch(() => null));
    if (!result.success)
        return Response.json({ error: "Enter a name, valid email, and a password of 12–128 characters." }, { status: 400 });
    const { name, email, password } = result.data;
    if (!await allowSource("registration", request.headers) || !await allowed("register:" + email, 5))
        return Response.json({ error: "Try again in 15 minutes." }, { status: 429 });
    try {
        await db.user.create({ data: { name, email, passwordHash: await hashPassword(password) } });
    }
    catch (e) {
        if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002"))
            throw e;
    }
    return Response.json({ ok: true });
}
