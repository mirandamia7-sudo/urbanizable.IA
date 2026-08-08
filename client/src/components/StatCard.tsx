import type { TransactionType } from "../types";
import { TYPE_META } from "../lib/typeMeta";
import { formatCurrency } from "../lib/format";

export function StatCard({ type, amount }: { type: TransactionType; amount: number }) {
  const meta = TYPE_META[type];
  const Icon = meta.icon;
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: meta.bg, color: meta.color }}
      >
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{meta.label}</p>
        <p className="text-xl font-semibold text-slate-900">{formatCurrency(amount)}</p>
      </div>
    </div>
  );
}

export function BalanceCard({ balance }: { balance: number }) {
  const positive = balance >= 0;
  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm ${
        positive ? "border-indigo-200 bg-indigo-600" : "border-red-200 bg-red-600"
      }`}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-white/70">Net Balance</p>
      <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(balance)}</p>
      <p className="mt-1 text-xs text-white/70">Income + Extras − Spends − Investments</p>
    </div>
  );
}
