import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "rose",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ElementType;
  tone?: "rose" | "amber" | "green" | "red";
}) {
  const toneClass = {
    rose: "bg-rose-100 text-rose-800",
    amber: "bg-amber-100 text-amber-800",
    green: "bg-green-100 text-green-800",
    red: "bg-red-100 text-red-800",
  }[tone];

  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border bg-card p-5 shadow-sm">
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-2 font-heading text-3xl font-semibold">{value}</p>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </div>
      <span className={cn("rounded-xl p-2.5", toneClass)}>
        <Icon className="size-5" />
      </span>
    </div>
  );
}