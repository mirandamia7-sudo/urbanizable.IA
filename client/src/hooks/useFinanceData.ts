import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Category, CategorySummary, MonthlySummary, Totals, Transaction } from "../types";

export function useFinanceData() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totals, setTotals] = useState<Totals | null>(null);
  const [byCategory, setByCategory] = useState<CategorySummary[]>([]);
  const [monthly, setMonthly] = useState<MonthlySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [tx, cats, tot, cat, month] = await Promise.all([
        api.listTransactions(),
        api.listCategories(),
        api.getTotals(),
        api.getByCategory(),
        api.getMonthly(6),
      ]);
      setTransactions(tx);
      setCategories(cats);
      setTotals(tot);
      setByCategory(cat);
      setMonthly(month);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { transactions, categories, totals, byCategory, monthly, loading, error, refresh };
}
