import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
function derive(password: string, salt: string): Promise<Buffer> {
    return new Promise((resolve, reject) => scrypt(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 }, (err, key) => err ? reject(err) : resolve(key)));
}
export async function hashPassword(password: string) { const salt = randomBytes(16).toString("hex"); return salt + ":" + (await derive(password, salt)).toString("hex"); }
export async function matchesPassword(password: string, hash: string) { const [salt, key] = hash.split(":"); const derived = await derive(password, salt); return timingSafeEqual(derived, Buffer.from(key, "hex")); }
