import { createContext, useContext, type ReactNode } from "react";
import { useFinanceData } from "../hooks/useFinanceData";

type FinanceContextValue = ReturnType<typeof useFinanceData>;

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const value = useFinanceData();
  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used within a FinanceProvider");
  return ctx;
}
