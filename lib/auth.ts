import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { db } from "./db";
import { matchesPassword } from "./password";
export async function allowed(key: string, maximum: number) {
    await db.attempt.deleteMany({ where: { expires: { lt: new Date() } } });
    const opaque = createHash("sha256").update(key).digest("hex");
    const [row] = await db.$queryRaw<{
        count: number;
    }[]> `INSERT INTO "Attempt" ("key","count","expires") VALUES (${opaque},1,NOW()+INTERVAL '15 minutes')
  ON CONFLICT ("key") DO UPDATE SET "count"=CASE WHEN "Attempt"."expires"<=NOW() THEN 1 ELSE "Attempt"."count"+1 END,
  "expires"=CASE WHEN "Attempt"."expires"<=NOW() THEN NOW()+INTERVAL '15 minutes' ELSE "Attempt"."expires" END RETURNING "count"`;
    return row.count <= maximum;
}
export function trustedSource(headers: Record<string, unknown> | Headers | undefined) {
    const name = process.env.TRUSTED_CLIENT_IP_HEADER?.toLowerCase();
    if (!name || !headers)
        return undefined;
    const value = headers instanceof Headers ? headers.get(name) : headers[name];
    const ip = typeof value === "string" ? value.trim() : "";
    return isIP(ip) ? ip : undefined;
}
export async function allowSource(action: string, headers: Record<string, unknown> | Headers | undefined) {
    const ip = trustedSource(headers);
    return ip ? allowed(action + ":source:" + ip, action === "registration" ? 8 : 40) : allowed(action + ":shared", action === "registration" ? 40 : 200);
}
export const authOptions: NextAuthOptions = {
    session: { strategy: "jwt", maxAge: 7 * 86400 }, pages: { signIn: "/signin" },
    providers: [Credentials({ name: "Email and password", credentials: { email: { type: "email" }, password: { type: "password" } }, async authorize(input, req) {
                const email = input?.email?.trim().toLowerCase(), password = input?.password;
                if (!email || email.length > 254 || !password || password.length > 128 || !await allowSource("signin", req.headers) || !await allowed("login:" + email, 12))
                    return null;
                const u = await db.user.findUnique({ where: { email } });
                const valid = await matchesPassword(password, u?.passwordHash ?? "00000000000000000000000000000000:" + "00".repeat(64));
                return u && valid ? { id: u.id, name: u.name, email: u.email } : null;
            } })], callbacks: { async session({ session, token }) { if (session.user && token.sub)
            session.user.id = token.sub; return session; } }
};
