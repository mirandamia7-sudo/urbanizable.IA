export type TransactionType = "income" | "spend" | "investment" | "extra";

export const TRANSACTION_TYPES: TransactionType[] = ["income", "spend", "investment", "extra"];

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
