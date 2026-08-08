import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "..", "..", "data");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.DB_PATH ?? path.join(dataDir, "finance.db");

export const db = new Database(dbPath);

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('income', 'spend', 'investment', 'extra')),
    color TEXT NOT NULL DEFAULT '#6366f1',
    UNIQUE(name, type)
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('income', 'spend', 'investment', 'extra')),
    category TEXT NOT NULL,
    amount REAL NOT NULL CHECK (amount >= 0),
    description TEXT NOT NULL DEFAULT '',
    date TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
  CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
`);

const DEFAULT_CATEGORIES: Array<{ name: string; type: string; color: string }> = [
  { name: "Salary", type: "income", color: "#22c55e" },
  { name: "Freelance", type: "income", color: "#16a34a" },
  { name: "Bonus", type: "income", color: "#4ade80" },
  { name: "Interest", type: "income", color: "#86efac" },

  { name: "Housing", type: "spend", color: "#ef4444" },
  { name: "Groceries", type: "spend", color: "#f97316" },
  { name: "Transport", type: "spend", color: "#f59e0b" },
  { name: "Utilities", type: "spend", color: "#eab308" },
  { name: "Dining", type: "spend", color: "#fb7185" },
  { name: "Health", type: "spend", color: "#f43f5e" },
  { name: "Entertainment", type: "spend", color: "#e11d48" },
  { name: "Shopping", type: "spend", color: "#dc2626" },

  { name: "Stocks", type: "investment", color: "#3b82f6" },
  { name: "Crypto", type: "investment", color: "#6366f1" },
  { name: "Retirement Fund", type: "investment", color: "#8b5cf6" },
  { name: "Real Estate", type: "investment", color: "#0ea5e9" },

  { name: "Gifts", type: "extra", color: "#a855f7" },
  { name: "Refunds", type: "extra", color: "#d946ef" },
  { name: "Miscellaneous", type: "extra", color: "#c026d3" },
];

const insertCategory = db.prepare(
  "INSERT OR IGNORE INTO categories (id, name, type, color) VALUES (?, ?, ?, ?)"
);

const seedCategories = db.transaction(() => {
  for (const cat of DEFAULT_CATEGORIES) {
    insertCategory.run(`${cat.type}:${cat.name}`.toLowerCase().replace(/\s+/g, "-"), cat.name, cat.type, cat.color);
  }
});

seedCategories();

const countRow = db.prepare("SELECT COUNT(*) as count FROM transactions").get() as { count: number };

if (countRow.count === 0) {
  const insertTx = db.prepare(
    "INSERT INTO transactions (id, type, category, amount, description, date) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const seedTx = db.transaction(() => {
    const today = new Date();
    const iso = (offsetDays: number) => {
      const d = new Date(today);
      d.setDate(d.getDate() - offsetDays);
      return d.toISOString().slice(0, 10);
    };
    const sample: Array<[string, string, number, string, number]> = [
      ["income", "Salary", 4200, "Monthly salary", 28],
      ["income", "Freelance", 650, "Landing page project", 20],
      ["spend", "Housing", 1200, "Rent", 27],
      ["spend", "Groceries", 380, "Supermarket runs", 15],
      ["spend", "Transport", 90, "Metro pass", 12],
      ["spend", "Dining", 145, "Restaurants", 8],
      ["spend", "Entertainment", 60, "Streaming + movies", 5],
      ["investment", "Stocks", 500, "Index fund purchase", 25],
      ["investment", "Crypto", 150, "DCA buy", 10],
      ["extra", "Gifts", 80, "Birthday gift received", 3],
      ["extra", "Refunds", 45, "Online store refund", 1],
    ];
    for (const [type, category, amount, description, days] of sample) {
      insertTx.run(crypto.randomUUID(), type, category, amount, description, iso(days as number));
    }
  });
  seedTx();
}
