export type TransactionType = "income" | "spend" | "investment" | "extra";

export interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  amount: number;
  description: string;
  date: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
}

export interface Totals {
  totals: Record<TransactionType, number>;
  balance: number;
  netWorthContribution: number;
}

export interface CategorySummary {
  category: string;
  type: TransactionType;
  color: string;
  total: number;
}

export interface MonthlySummary {
  month: string;
  income: number;
  spend: number;
  investment: number;
  extra: number;
}
