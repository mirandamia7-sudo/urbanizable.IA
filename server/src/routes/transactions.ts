import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { TRANSACTION_TYPES } from "../types.js";

export const transactionsRouter = Router();

const transactionSchema = z.object({
  type: z.enum(TRANSACTION_TYPES as [string, ...string[]]),
  category: z.string().min(1).max(60),
  amount: z.number().positive(),
  description: z.string().max(280).default(""),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be in YYYY-MM-DD format"),
});

const querySchema = z.object({
  type: z.enum(TRANSACTION_TYPES as [string, ...string[]]).optional(),
  category: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  search: z.string().optional(),
});

transactionsRouter.get("/", (req, res) => {
  const parsed = querySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { type, category, from, to, search } = parsed.data;

  const clauses: string[] = [];
  const params: Record<string, unknown> = {};

  if (type) {
    clauses.push("type = @type");
    params.type = type;
  }
  if (category) {
    clauses.push("category = @category");
    params.category = category;
  }
  if (from) {
    clauses.push("date >= @from");
    params.from = from;
  }
  if (to) {
    clauses.push("date <= @to");
    params.to = to;
  }
  if (search) {
    clauses.push("(description LIKE @search OR category LIKE @search)");
    params.search = `%${search}%`;
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM transactions ${where} ORDER BY date DESC, created_at DESC`)
    .all(params);

  res.json(rows);
});

transactionsRouter.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM transactions WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Transaction not found" });
  res.json(row);
});

transactionsRouter.post("/", (req, res) => {
  const parsed = transactionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { type, category, amount, description, date } = parsed.data;
  const id = crypto.randomUUID();

  db.prepare(
    "INSERT INTO transactions (id, type, category, amount, description, date) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, type, category, amount, description, date);

  ensureCategory(type, category);

  const created = db.prepare("SELECT * FROM transactions WHERE id = ?").get(id);
  res.status(201).json(created);
});

transactionsRouter.put("/:id", (req, res) => {
  const parsed = transactionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const existing = db.prepare("SELECT id FROM transactions WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Transaction not found" });

  const { type, category, amount, description, date } = parsed.data;
  db.prepare(
    "UPDATE transactions SET type = ?, category = ?, amount = ?, description = ?, date = ? WHERE id = ?"
  ).run(type, category, amount, description, date, req.params.id);

  ensureCategory(type, category);

  const updated = db.prepare("SELECT * FROM transactions WHERE id = ?").get(req.params.id);
  res.json(updated);
});

transactionsRouter.delete("/:id", (req, res) => {
  const result = db.prepare("DELETE FROM transactions WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Transaction not found" });
  res.status(204).send();
});

function ensureCategory(type: string, name: string) {
  const id = `${type}:${name}`.toLowerCase().replace(/\s+/g, "-");
  db.prepare("INSERT OR IGNORE INTO categories (id, name, type, color) VALUES (?, ?, ?, ?)").run(
    id,
    name,
    type,
    "#64748b"
  );
}
