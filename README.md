# FX Replay Challenge

A full-stack trading order dashboard built with **Express + TypeScript** (backend) and **Angular 16 + Angular Material + Tailwind** (frontend).

Users can create, view, edit, and delete trade orders for FX pairs (BTC/USD, EUR/USD, ETH/USD) with real-time validation against market prices.

## Features

- **Trade Order CRUD** — Create, list, edit (via dialog), and soft-delete orders
- **Server-side pagination & sorting** — Configurable page size with multi-column sorting
- **Price validation** — Limit and stop orders are validated against hardcoded market prices
- **Pair restriction** — Only valid trading pairs accepted (BTCUSD, EURUSD, ETHUSD)
- **Computed categories** — Orders are automatically labeled as MARKET ORDER, LIMIT ORDER, STOP ORDER, or SELL ORDER
- **Swagger API docs** — Interactive API documentation at `/api-docs`
- **Unit tests** — 37 Jest tests covering validation middleware and service logic

## Tech Stack

| Layer    | Technologies                                      |
|----------|---------------------------------------------------|
| Backend  | Node.js, Express, TypeScript                      |
| Frontend | Angular 16, Angular Material, Tailwind CSS, RxJS  |
| Storage  | In-memory Map (no database required)              |
| Testing  | Jest, ts-jest                                     |
| Docs     | Swagger (swagger-jsdoc + swagger-ui-express)      |

## Prerequisites

- **Node.js** >= 18
- **npm** >= 9
- **Angular CLI** (`npm install -g @angular/cli@16`)

## Getting Started

### 1. Clone the repository

```bash
git clone <repo-url>
cd fx-replay-challenge
```

### 2. Start the backend

```bash
cd backend
npm install
npm run dev
```

The API server starts on **http://localhost:3000**. Swagger docs are available at **http://localhost:3000/api-docs**.

### 3. Start the frontend

```bash
cd frontend
npm install
ng serve
```

The Angular app starts on **http://localhost:4200**.

### 4. Run tests

```bash
cd backend
npm test
```

## API Endpoints

| Method   | Path                 | Description                    |
|----------|----------------------|--------------------------------|
| `GET`    | `/trade_orders`      | List orders (paginated/sorted) |
| `GET`    | `/trade_orders/:id`  | Get a single order             |
| `POST`   | `/trade_orders`      | Create a new order             |
| `PATCH`  | `/trade_orders/:id`  | Update an existing order       |
| `DELETE` | `/trade_orders/:id`  | Soft-delete an order           |

## Validation Rules

### Basic fields

- **side**: `buy` or `sell`
- **type**: `limit`, `market`, or `stop`
- **amount**: positive number, max 2 decimal places
- **price**: positive number, max 5 decimal places
- **pair**: one of `BTCUSD`, `EURUSD`, `ETHUSD`

### Price vs market (limit & stop orders)

| Side | Type  | Rule                 |
|------|-------|----------------------|
| buy  | limit | price < market price |
| sell | limit | price > market price |
| buy  | stop  | price > market price |
| sell | stop  | price < market price |

Market orders skip the price-vs-market check.

## Project Structure

```
fx-replay-challenge/
├── backend/
│   ├── src/
│   │   ├── __tests__/        # Jest unit tests
│   │   ├── constants/        # Market prices, valid pairs
│   │   ├── controllers/      # Request/response handling
│   │   ├── middlewares/       # Validation, error handling
│   │   ├── models/           # TypeScript interfaces & enums
│   │   ├── routes/           # Express routes + Swagger JSDoc
│   │   ├── seed/             # Sample data for demo
│   │   ├── services/         # Business logic
│   │   ├── store/            # In-memory Map storage
│   │   ├── app.ts            # Express app entry point
│   │   └── swagger.ts        # Swagger config
│   ├── jest.config.ts
│   └── package.json
├── frontend/
│   ├── src/app/
│   │   ├── core/services/    # HTTP service
│   │   ├── features/trades/  # Trade list, create, edit dialog
│   │   └── shared/models/    # Shared TypeScript models
│   └── package.json
├── ARCHITECTURE.md            # Detailed architecture document
└── README.md
```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed design decisions, data model, validation logic, and component documentation.
