import { Router } from "express";
import { db } from "../db/index.js";
import type { TransactionType } from "../types.js";

export const summaryRouter = Router();

interface TotalsRow {
  type: TransactionType;
  total: number;
}

summaryRouter.get("/totals", (req, res) => {
  const { from, to } = req.query as { from?: string; to?: string };
  const clauses: string[] = [];
  const params: Record<string, unknown> = {};
  if (from) {
    clauses.push("date >= @from");
    params.from = from;
  }
  if (to) {
    clauses.push("date <= @to");
    params.to = to;
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

  const rows = db
    .prepare(`SELECT type, COALESCE(SUM(amount), 0) as total FROM transactions ${where} GROUP BY type`)
    .all(params) as TotalsRow[];

  const totals: Record<TransactionType, number> = {
    income: 0,
    spend: 0,
    investment: 0,
    extra: 0,
  };
  for (const row of rows) {
    totals[row.type] = row.total;
  }

  const balance = totals.income + totals.extra - totals.spend - totals.investment;
  const netWorthContribution = totals.income + totals.extra - totals.spend;

  res.json({ totals, balance, netWorthContribution });
});

summaryRouter.get("/by-category", (req, res) => {
  const { type, from, to } = req.query as { type?: string; from?: string; to?: string };
  const clauses: string[] = [];
  const params: Record<string, unknown> = {};
  if (type) {
    clauses.push("t.type = @type");
    params.type = type;
  }
  if (from) {
    clauses.push("t.date >= @from");
    params.from = from;
  }
  if (to) {
    clauses.push("t.date <= @to");
    params.to = to;
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

  const rows = db
    .prepare(
      `SELECT t.category as category, t.type as type, COALESCE(c.color, '#64748b') as color, SUM(t.amount) as total
       FROM transactions t
       LEFT JOIN categories c ON c.name = t.category AND c.type = t.type
       ${where}
       GROUP BY t.category, t.type
       ORDER BY total DESC`
    )
    .all(params);

  res.json(rows);
});

summaryRouter.get("/monthly", (req, res) => {
  const months = Number(req.query.months ?? 6);
  const rows = db
    .prepare(
      `SELECT strftime('%Y-%m', date) as month, type, COALESCE(SUM(amount), 0) as total
       FROM transactions
       WHERE date >= date('now', ?)
       GROUP BY month, type
       ORDER BY month ASC`
    )
    .all(`-${months} months`) as Array<{ month: string; type: TransactionType; total: number }>;

  const byMonth = new Map<string, Record<TransactionType, number>>();
  for (const row of rows) {
    if (!byMonth.has(row.month)) {
      byMonth.set(row.month, { income: 0, spend: 0, investment: 0, extra: 0 });
    }
    byMonth.get(row.month)![row.type] = row.total;
  }

  const result = Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, totals]) => ({ month, ...totals }));

  res.json(result);
});
