import type { Category, CategorySummary, MonthlySummary, Totals, Transaction, TransactionType } from "../types";

const BASE = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error ? JSON.stringify(body.error) : `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export interface TransactionFilters {
  type?: TransactionType;
  category?: string;
  from?: string;
  to?: string;
  search?: string;
}

function buildQuery(params: object): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params as Record<string, unknown>)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const str = query.toString();
  return str ? `?${str}` : "";
}

export const api = {
  listTransactions: (filters: TransactionFilters = {}) =>
    request<Transaction[]>(`/transactions${buildQuery(filters)}`),

  createTransaction: (data: Omit<Transaction, "id" | "created_at">) =>
    request<Transaction>("/transactions", { method: "POST", body: JSON.stringify(data) }),

  updateTransaction: (id: string, data: Omit<Transaction, "id" | "created_at">) =>
    request<Transaction>(`/transactions/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  deleteTransaction: (id: string) => request<void>(`/transactions/${id}`, { method: "DELETE" }),

  listCategories: (type?: TransactionType) => request<Category[]>(`/categories${buildQuery({ type })}`),

  createCategory: (data: { name: string; type: TransactionType; color?: string }) =>
    request<Category>("/categories", { method: "POST", body: JSON.stringify(data) }),

  deleteCategory: (id: string) => request<void>(`/categories/${id}`, { method: "DELETE" }),

  getTotals: (params: { from?: string; to?: string } = {}) =>
    request<Totals>(`/summary/totals${buildQuery(params)}`),

  getByCategory: (params: { type?: TransactionType; from?: string; to?: string } = {}) =>
    request<CategorySummary[]>(`/summary/by-category${buildQuery(params)}`),

  getMonthly: (months = 6) => request<MonthlySummary[]>(`/summary/monthly${buildQuery({ months })}`),
};
