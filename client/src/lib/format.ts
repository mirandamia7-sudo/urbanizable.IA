const CURRENCY_STORAGE_KEY = "finance-tracker:currency";

export function getStoredCurrency(): string {
  return localStorage.getItem(CURRENCY_STORAGE_KEY) ?? "USD";
}

export function setStoredCurrency(currency: string) {
  localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
}

export function formatCurrency(amount: number, currency = getStoredCurrency()): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export function formatDate(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatMonth(month: string): string {
  const [year, m] = month.split("-");
  const date = new Date(Number(year), Number(m) - 1, 1);
  return new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" }).format(date);
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
