import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function DashboardIndexPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  if (session.user.isBlocked) redirect("/blocked");

  const role = session.user.role;
  if (role === "admin") redirect("/dashboard/admin");
  if (role === "vendor") redirect("/dashboard/vendor");
  redirect("/dashboard/customer");
}