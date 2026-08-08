import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useFinance } from "../context/FinanceContext";
import { TransactionTable } from "../components/TransactionTable";
import { Modal } from "../components/Modal";
import { TransactionForm } from "../components/TransactionForm";
import { TRANSACTION_TYPES, TYPE_META } from "../lib/typeMeta";
import { api } from "../lib/api";
import type { Transaction, TransactionType } from "../types";
import clsx from "clsx";

export function Transactions() {
  const { transactions, loading, refresh } = useFinance();
  const [typeFilter, setTypeFilter] = useState<TransactionType | "all">("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Transaction | null | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (search) {
        const haystack = `${tx.category} ${tx.description}`.toLowerCase();
        if (!haystack.includes(search.toLowerCase())) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, search]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    await api.deleteTransaction(pendingDelete.id);
    setPendingDelete(null);
    await refresh();
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
          <p className="text-sm text-slate-500">All your income, spends, investments and extras.</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(null)}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
        >
          <Plus size={16} /> Add transaction
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5">
          <FilterChip active={typeFilter === "all"} onClick={() => setTypeFilter("all")} color="#334155">
            All
          </FilterChip>
          {TRANSACTION_TYPES.map((type) => (
            <FilterChip
              key={type}
              active={typeFilter === type}
              onClick={() => setTypeFilter(type)}
              color={TYPE_META[type].color}
            >
              {TYPE_META[type].label}
            </FilterChip>
          ))}
        </div>
        <div className="relative ml-auto w-full max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search category or description"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-indigo-400 focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : (
        <TransactionTable transactions={filtered} onEdit={setEditing} onDelete={setPendingDelete} />
      )}

      {editing !== undefined && (
        <Modal
          title={editing ? "Edit transaction" : "Add transaction"}
          onClose={() => setEditing(undefined)}
        >
          <TransactionForm initial={editing} onClose={() => setEditing(undefined)} />
        </Modal>
      )}

      {pendingDelete && (
        <Modal title="Delete transaction" onClose={() => setPendingDelete(null)}>
          <p className="mb-4 text-sm text-slate-600">
            Are you sure you want to delete <strong>{pendingDelete.category}</strong> (
            {pendingDelete.description || "no description"}
            )? This cannot be undone.
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  color,
  children,
}: {
  active: boolean;
  onClick: () => void;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
        !active && "bg-slate-100 text-slate-500 hover:bg-slate-200"
      )}
      style={active ? { backgroundColor: color, color: "white" } : undefined}
    >
      {children}
    </button>
  );
}
