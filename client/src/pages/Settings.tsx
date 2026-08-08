import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useFinance } from "../context/FinanceContext";
import { TRANSACTION_TYPES, TYPE_META } from "../lib/typeMeta";
import { getStoredCurrency, setStoredCurrency } from "../lib/format";
import { api } from "../lib/api";
import type { TransactionType } from "../types";

const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "INR", "CAD", "AUD", "BRL", "MXN", "CHF"];

export function Settings() {
  const { categories, refresh } = useFinance();
  const [currency, setCurrency] = useState(getStoredCurrency());
  const [newCategoryByType, setNewCategoryByType] = useState<Record<TransactionType, string>>({
    income: "",
    spend: "",
    investment: "",
    extra: "",
  });
  const [error, setError] = useState<string | null>(null);

  function handleCurrencyChange(value: string) {
    setCurrency(value);
    setStoredCurrency(value);
  }

  async function addCategory(type: TransactionType) {
    const name = newCategoryByType[type].trim();
    if (!name) return;
    setError(null);
    try {
      await api.createCategory({ name, type, color: TYPE_META[type].color });
      setNewCategoryByType((prev) => ({ ...prev, [type]: "" }));
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add category");
    }
  }

  async function deleteCategory(id: string) {
    setError(null);
    try {
      await api.deleteCategory(id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete category. It may be in use.");
    }
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Manage your currency and categories.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">Currency</h2>
        <select
          value={currency}
          onChange={(e) => handleCurrencyChange(e.target.value)}
          className="w-full max-w-xs rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none"
        >
          {CURRENCIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {TRANSACTION_TYPES.map((type) => {
          const meta = TYPE_META[type];
          const typeCategories = categories.filter((c) => c.type === type);
          return (
            <div key={type} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: meta.color }} />
                {meta.label} categories
              </h2>
              <ul className="mb-3 flex flex-col gap-1.5">
                {typeCategories.map((cat) => (
                  <li
                    key={cat.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-sm text-slate-600"
                  >
                    {cat.name}
                    <button
                      type="button"
                      onClick={() => deleteCategory(cat.id)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-red-600"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
                {typeCategories.length === 0 && <li className="text-sm text-slate-400">No categories yet</li>}
              </ul>
              <div className="flex gap-2">
                <input
                  value={newCategoryByType[type]}
                  onChange={(e) => setNewCategoryByType((prev) => ({ ...prev, [type]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCategory(type);
                    }
                  }}
                  placeholder="New category"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:border-indigo-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => addCategory(type)}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Add
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
