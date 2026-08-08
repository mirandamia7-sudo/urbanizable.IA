import type { TransactionType } from "../types";
import { TrendingUp, ShoppingBag, LineChart, Sparkles } from "lucide-react";

export const TRANSACTION_TYPES: TransactionType[] = ["income", "spend", "investment", "extra"];

export const TYPE_META: Record<
  TransactionType,
  { label: string; singular: string; color: string; bg: string; icon: typeof TrendingUp }
> = {
  income: {
    label: "Income",
    singular: "Income",
    color: "#16a34a",
    bg: "#dcfce7",
    icon: TrendingUp,
  },
  spend: {
    label: "Spends",
    singular: "Spend",
    color: "#dc2626",
    bg: "#fee2e2",
    icon: ShoppingBag,
  },
  investment: {
    label: "Investments",
    singular: "Investment",
    color: "#2563eb",
    bg: "#dbeafe",
    icon: LineChart,
  },
  extra: {
    label: "Extras",
    singular: "Extra",
    color: "#9333ea",
    bg: "#f3e8ff",
    icon: Sparkles,
  },
};
