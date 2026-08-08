import { useState } from "react";
import { Plus } from "lucide-react";
import { useFinance } from "../context/FinanceContext";
import { StatCard, BalanceCard } from "../components/StatCard";
import { MonthlyTrendChart } from "../components/MonthlyTrendChart";
import { CategoryBreakdown } from "../components/CategoryBreakdown";
import { Modal } from "../components/Modal";
import { TransactionForm } from "../components/TransactionForm";
import { TRANSACTION_TYPES, TYPE_META } from "../lib/typeMeta";
import type { TransactionType } from "../types";

export function Dashboard() {
  const { totals, byCategory, monthly, loading, error } = useFinance();
  const [showForm, setShowForm] = useState(false);
  const [breakdownType, setBreakdownType] = useState<TransactionType>("spend");

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
          <p className="text-sm text-slate-500">Track your income, spends, investments and extras.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
        >
          <Plus size={16} /> Add transaction
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <BalanceCard balance={totals?.balance ?? 0} />
        {TRANSACTION_TYPES.map((type) => (
          <StatCard key={type} type={type} amount={totals?.totals[type] ?? 0} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Monthly trend (last 6 months)</h2>
          {loading ? <ChartSkeleton /> : <MonthlyTrendChart data={monthly} />}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700">Breakdown by category</h2>
          </div>
          <div className="mb-4 flex gap-1.5 overflow-x-auto">
            {TRANSACTION_TYPES.map((type) => {
              const active = breakdownType === type;
              const meta = TYPE_META[type];
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setBreakdownType(type)}
                  className="whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors"
                  style={
                    active
                      ? { backgroundColor: meta.color, color: "white" }
                      : { backgroundColor: "#f1f5f9", color: "#64748b" }
                  }
                >
                  {meta.label}
                </button>
              );
            })}
          </div>
          {loading ? <ChartSkeleton /> : <CategoryBreakdown data={byCategory} type={breakdownType} />}
        </div>
      </div>

      {showForm && (
        <Modal title="Add transaction" onClose={() => setShowForm(false)}>
          <TransactionForm onClose={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}

function ChartSkeleton() {
  return <div className="h-56 w-full animate-pulse rounded-xl bg-slate-100" />;
}
