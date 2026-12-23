import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const N = 2 ** 15, r = 8, p = 1, LEN = 64;
const derive = (pw: string, salt: Buffer) =>
  new Promise<Buffer>((ok, no) => scrypt(pw.normalize("NFKC"), salt, LEN, { N, r, p, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? no(e) : ok(k))));

export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}:${(await derive(pw, salt)).toString("base64")}`;
}

export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":").map((x) => Buffer.from(x, "base64"));
  if (!salt?.length || hash?.length !== LEN) return false;
  return timingSafeEqual(await derive(pw, salt), hash);
}
