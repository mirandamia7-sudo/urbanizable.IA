import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { TRANSACTION_TYPES } from "../types.js";

export const categoriesRouter = Router();

const categorySchema = z.object({
  name: z.string().min(1).max(60),
  type: z.enum(TRANSACTION_TYPES as [string, ...string[]]),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#6366f1"),
});

categoriesRouter.get("/", (req, res) => {
  const type = req.query.type as string | undefined;
  const rows = type
    ? db.prepare("SELECT * FROM categories WHERE type = ? ORDER BY name").all(type)
    : db.prepare("SELECT * FROM categories ORDER BY type, name").all();
  res.json(rows);
});

categoriesRouter.post("/", (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { name, type, color } = parsed.data;
  const id = `${type}:${name}`.toLowerCase().replace(/\s+/g, "-");

  db.prepare("INSERT OR IGNORE INTO categories (id, name, type, color) VALUES (?, ?, ?, ?)").run(
    id,
    name,
    type,
    color
  );

  const created = db.prepare("SELECT * FROM categories WHERE id = ?").get(id);
  res.status(201).json(created);
});

categoriesRouter.delete("/:id", (req, res) => {
  const inUse = db
    .prepare("SELECT COUNT(*) as count FROM transactions t JOIN categories c ON t.category = c.name AND t.type = c.type WHERE c.id = ?")
    .get(req.params.id) as { count: number };

  if (inUse.count > 0) {
    return res.status(409).json({ error: "Category is in use by existing transactions" });
  }

  const result = db.prepare("DELETE FROM categories WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Category not found" });
  res.status(204).send();
});
