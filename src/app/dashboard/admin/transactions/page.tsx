import { AdminTransactions } from "@/components/dashboard/admin-transactions";
import { requireRole } from "@/lib/session";

export default async function AdminTransactionsPage() {
  await requireRole(["admin"]);
  return (
    <div className="mx-auto max-w-6xl p-4">
      <AdminTransactions />
    </div>
  );
}