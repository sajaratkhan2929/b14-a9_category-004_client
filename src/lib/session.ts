import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type Role = "customer" | "vendor" | "admin";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireRole(allowed: Role[]) {
  const session = await getSession();
  if (!session) redirect("/sign-in");

  const user = session.user;
  if (user.isBlocked) redirect("/blocked");
  if (!allowed.includes(user.role as Role)) redirect("/");

  return user;
}