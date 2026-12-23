import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, sessions, users } from "@/db";
import { SESSION_COOKIE } from "./constants";

const DAYS = 7;
export type Role = "admin" | "editor" | "author";
export type SessionUser = { id: number; name: string; email: string; role: Role };
const RANK: Record<Role, number> = { author: 1, editor: 2, admin: 3 };
export const can = (user: SessionUser, min: Role) => RANK[user.role] >= RANK[min];

const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + DAYS * 864e5);
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db.insert(sessions).values({ tokenHash: hash(token), userId, expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_SITE_URL?.startsWith("http://localhost"), path: "/", expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.tokenHash, hash(token)));
  jar.delete(SESSION_COOKIE);
}

export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [u] = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role })
    .from(sessions).innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, hash(token)), gt(sessions.expiresAt, new Date()), eq(users.active, true)));
  return u ?? null;
});

/** يُستدعى في كل صفحة وكل إجراء إداري؛ لا يُكتفى بفحص الكعكة في proxy */
export async function requireUser(min: Role = "author"): Promise<SessionUser> {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  if (!can(user, min)) redirect("/admin?denied=1");
  return user;
}
