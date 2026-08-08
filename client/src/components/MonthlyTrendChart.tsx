import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthlySummary } from "../types";
import { formatCurrency, formatMonth } from "../lib/format";
import { TYPE_META } from "../lib/typeMeta";

export function MonthlyTrendChart({ data }: { data: MonthlySummary[] }) {
  if (data.length === 0) {
    return <div className="flex h-64 items-center justify-center text-sm text-slate-400">No data yet</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis
          dataKey="month"
          tickFormatter={formatMonth}
          tick={{ fontSize: 12, fill: "#94a3b8" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 12, fill: "#94a3b8" }}
          axisLine={false}
          tickLine={false}
          width={56}
          tickFormatter={(v) => `${v >= 1000 ? `${v / 1000}k` : v}`}
        />
        <Tooltip
          formatter={(value) => formatCurrency(Number(value))}
          labelFormatter={(label) => formatMonth(String(label))}
        />
        <Legend formatter={(value) => TYPE_META[value as keyof typeof TYPE_META]?.label ?? value} />
        {(["income", "spend", "investment", "extra"] as const).map((type) => (
          <Bar key={type} dataKey={type} fill={TYPE_META[type].color} radius={[4, 4, 0, 0]} maxBarSize={28} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
