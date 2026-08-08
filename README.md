# Finance Tracker

A personal finance tracker for logging **income**, **spends**, **investments**, and **extras**, with a dashboard for visualizing trends and category breakdowns.

## Features

- 📊 **Dashboard** — net balance, totals per category type, a 6-month trend chart, and a per-category pie chart breakdown.
- 💸 **Transactions** — add, edit, delete, filter (by type), and search transactions.
- 🏷️ **Categories** — sensible defaults per type (e.g. Salary, Housing, Stocks, Gifts), plus the ability to add/remove custom categories from Settings.
- 💱 **Currency** — pick your preferred display currency (persisted in the browser).
- 🗄️ Data is stored locally in a SQLite file, so there's nothing to configure — it just works out of the box.

## Tech stack

- **Client**: React 19 + TypeScript, Vite, Tailwind CSS, Recharts, React Router, lucide-react icons.
- **Server**: Node.js + Express + TypeScript, better-sqlite3 (file-based database, no external service required), Zod for request validation.

## Project structure

```
.
├── client/          # React + Vite frontend
│   └── src/
│       ├── components/  # Reusable UI (charts, forms, table, modal, layout)
│       ├── context/      # Shared finance data context
│       ├── hooks/        # Data-fetching hook
│       ├── lib/           # API client, formatting helpers, type metadata
│       ├── pages/        # Dashboard, Transactions, Settings
│       └── types/        # Shared TypeScript types
└── server/          # Express + SQLite backend
    └── src/
        ├── db/            # SQLite setup, schema, and seed data
        ├── routes/        # transactions, categories, summary REST endpoints
        └── index.ts       # App entry point
```

## Getting started

Requires Node.js 18+.

```bash
# Install dependencies for both the client and server
npm run install:all

# Run both the API (port 4000) and the web app (port 5173) together
npm run dev
```

Then open http://localhost:5173 in your browser. The Vite dev server proxies `/api` requests to the Express backend, so no extra configuration is needed.

### Running client/server individually

```bash
npm run dev:server   # starts the API on http://localhost:4000
npm run dev:client    # starts the web app on http://localhost:5173
```

### Production build

```bash
npm run build   # builds the client (client/dist) and compiles the server (server/dist)
npm start        # starts the Express server, which also serves the built client
```

Once built, the whole app runs from a single Express process — visit whatever port the server is bound to (default `4000`) to use the app.

## API overview

All endpoints are namespaced under `/api`:

| Method | Path                          | Description                                   |
| ------ | ----------------------------- | ---------------------------------------------- |
| GET    | `/api/transactions`           | List transactions (supports `type`, `category`, `from`, `to`, `search` query params) |
| POST   | `/api/transactions`           | Create a transaction                           |
| PUT    | `/api/transactions/:id`       | Update a transaction                           |
| DELETE | `/api/transactions/:id`       | Delete a transaction                           |
| GET    | `/api/categories`             | List categories (supports `type` query param)  |
| POST   | `/api/categories`             | Create a category                              |
| DELETE | `/api/categories/:id`         | Delete a category (fails if still in use)      |
| GET    | `/api/summary/totals`         | Totals per type + net balance                  |
| GET    | `/api/summary/by-category`    | Totals grouped by category                     |
| GET    | `/api/summary/monthly`        | Monthly totals per type (for trend chart)      |

Transaction types are one of: `income`, `spend`, `investment`, `extra`.

## Data storage

The SQLite database file lives at `server/data/finance.db` and is created automatically on first run, seeded with a few sample transactions so the dashboard isn't empty. Delete that file to reset all data.
