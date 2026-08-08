import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { CategorySummary, TransactionType } from "../types";
import { formatCurrency } from "../lib/format";
import { TYPE_META } from "../lib/typeMeta";

export function CategoryBreakdown({
  data,
  type,
}: {
  data: CategorySummary[];
  type: TransactionType;
}) {
  const filtered = data.filter((d) => d.type === type);
  const total = filtered.reduce((sum, d) => sum + d.total, 0);

  if (filtered.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-slate-400">
        No {TYPE_META[type].label.toLowerCase()} recorded yet
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="h-48 w-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={filtered}
              dataKey="total"
              nameKey="category"
              innerRadius={45}
              outerRadius={70}
              paddingAngle={2}
            >
              {filtered.map((entry) => (
                <Cell key={entry.category} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatCurrency(Number(value))} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex w-full flex-col gap-2 text-sm">
        {filtered.map((entry) => (
          <li key={entry.category} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.category}
            </span>
            <span className="font-medium text-slate-900">
              {formatCurrency(entry.total)}{" "}
              <span className="text-xs text-slate-400">
                ({total > 0 ? Math.round((entry.total / total) * 100) : 0}%)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
