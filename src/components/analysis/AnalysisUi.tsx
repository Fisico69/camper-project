import type { QualityImportance } from "@/features/knowledge/quality";

export function ResultField({
  label,
  value,
}: {
  label: string;
  value?: string | number;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
      <div className="text-sm text-slate-500">{label}</div>

      <div className="mt-1 font-semibold text-slate-900">
        {value ?? "Non rilevato"}
      </div>
    </div>
  );
}

export function ScoreBox({
  label,
  value,
  variant = "blue",
}: {
  label: string;
  value: string;
  variant?: "blue" | "indigo";
}) {
  const styles =
    variant === "blue"
      ? "bg-blue-50 text-blue-900"
      : "bg-indigo-50 text-indigo-900";

  return (
    <div className={`rounded-xl px-6 py-4 text-center ${styles}`}>
      <div className="text-sm font-medium">{label}</div>
      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}

export function ListCard({
  title,
  items,
  variant,
  emptyText = "Nessuna informazione disponibile",
}: {
  title: string;
  items: string[];
  variant: "positive" | "warning" | "neutral";
  emptyText?: string;
}) {
  const styles = {
    positive: "border-green-200 bg-green-50",
    warning: "border-amber-200 bg-amber-50",
    neutral: "border-slate-200 bg-slate-50",
  };

  return (
    <div className={`rounded-xl border p-5 ${styles[variant]}`}>
      <h3 className="font-semibold text-slate-900">{title}</h3>

      {items.length > 0 ? (
        <ul className="mt-3 space-y-2 text-sm text-slate-700">
          {items.map((item) => (
            <li key={item} className="flex gap-2">
              <span aria-hidden="true">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-slate-600">{emptyText}</p>
      )}
    </div>
  );
}

export function QualityCheckCard({
  label,
  found,
  importance,
}: {
  label: string;
  found: boolean;
  importance: QualityImportance;
}) {
  const style = found
    ? "border-green-200 bg-green-50"
    : importance === "high"
      ? "border-red-200 bg-red-50"
      : "border-amber-200 bg-amber-50";

  return (
    <div className={`rounded-lg border p-4 ${style}`}>
      <div className="flex gap-3">
        <span aria-hidden="true">{found ? "✓" : "✕"}</span>

        <div>
          <div className="font-medium text-slate-900">{label}</div>

          {!found && (
            <div className="mt-1 text-xs uppercase text-slate-500">
              Priorità {translateImportance(importance)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function translateImportance(
  importance: QualityImportance,
): string {
  if (importance === "high") return "alta";
  if (importance === "medium") return "media";
  return "bassa";
}
