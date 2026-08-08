import { useMemo, useState } from "react";
import type { Transaction, TransactionType } from "../types";
import { TRANSACTION_TYPES, TYPE_META } from "../lib/typeMeta";
import { todayISO } from "../lib/format";
import { useFinance } from "../context/FinanceContext";
import { api } from "../lib/api";
import clsx from "clsx";

interface Props {
  initial?: Transaction | null;
  defaultType?: TransactionType;
  onClose: () => void;
}

export function TransactionForm({ initial, defaultType, onClose }: Props) {
  const { categories, refresh } = useFinance();
  const [type, setType] = useState<TransactionType>(initial?.type ?? defaultType ?? "spend");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [date, setDate] = useState(initial?.date ?? todayISO());
  const [newCategory, setNewCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categoryOptions = useMemo(
    () => categories.filter((c) => c.type === type).map((c) => c.name),
    [categories, type]
  );

  const isCustomCategory = category === "__custom__";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const finalCategory = isCustomCategory ? newCategory.trim() : category;
    const parsedAmount = Number(amount);

    if (!finalCategory) {
      setError("Please choose or enter a category.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Amount must be a positive number.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = { type, category: finalCategory, amount: parsedAmount, description, date };
      if (initial) {
        await api.updateTransaction(initial.id, payload);
      } else {
        await api.createTransaction(payload);
      }
      await refresh();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-500">Type</label>
        <div className="grid grid-cols-4 gap-2">
          {TRANSACTION_TYPES.map((t) => {
            const meta = TYPE_META[t];
            const active = type === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t);
                  setCategory("");
                }}
                className={clsx(
                  "flex flex-col items-center gap-1 rounded-xl border px-2 py-2 text-xs font-medium transition-colors",
                  active ? "border-transparent text-white" : "border-slate-200 text-slate-500 hover:bg-slate-50"
                )}
                style={active ? { backgroundColor: meta.color } : undefined}
              >
                {meta.singular}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-500">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none"
        >
          <option value="" disabled>
            Select a category
          </option>
          {categoryOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
          <option value="__custom__">+ Add new category</option>
        </select>
        {isCustomCategory && (
          <input
            autoFocus
            placeholder="New category name"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none"
          />
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-500">Amount</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-500">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-500">Description (optional)</label>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Grocery run at Trader Joe's"
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
      >
        {submitting ? "Saving..." : initial ? "Save changes" : "Add transaction"}
      </button>
    </form>
  );
}
