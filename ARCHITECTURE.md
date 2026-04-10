# Fx Replay Challenge

## Problem Understanding

A full-stack trading order dashboard with BUY and SELL capabilities. Users can view existing trade orders, create new ones, edit them, and soft-delete them through a clean, modular interface.

**User Flows:**

1. **View Trades**: `/trades` → Angular loads → GET `/trade_orders` → Display orders in Material table with sorting and pagination
2. **Create Trade**: `/trades/new` → Fill form → POST `/trade_orders` → Snackbar (success/error) → Redirect to `/trades`
3. **Edit Trade**: Click row in table → Dialog opens → PATCH `/trade_orders/:id` → Refresh table
4. **Delete Trade**: Click delete in dialog → DELETE `/trade_orders/:id` → Refresh table

---

## Constraints and Assumptions

- Orders are **categorized** into: MARKET ORDER, LIMIT ORDER, STOP ORDER, SELL ORDER
  - These are **derived labels**, not a separate field:
    - `side: 'sell'` → SELL ORDER (takes priority)
    - `type: 'market'` → MARKET ORDER
    - `type: 'limit'` → LIMIT ORDER
    - `type: 'stop'` → STOP ORDER
  - The backend computes and includes a `category` field in the response (frontend receives display-ready data)
- **Trading pairs** are restricted to: `BTCUSD`, `EURUSD`, `ETHUSD`
- **Price validation** enforces market-price constraints for limit and stop orders (see Validation Rules section)
- The frontend does **not** perform data transformations — data comes display-ready from the backend
- Auth (JWT) is **not** part of the current scope
- Error handling on both backend and frontend
- Modular and clean code
- Manual refresh only (no polling, no WebSockets)
- Backend seeds 5-10 sample trades on startup for demo purposes

---

## Technologies

| Layer    | Stack                                    |
|----------|------------------------------------------|
| Backend  | Node.js, Express, TypeScript             |
| Frontend | Angular 16, TypeScript, Tailwind, Angular Material |
| Storage  | In-memory `Map<string, TradeOrder>`      |
| Testing  | Jest + ts-jest (backend unit tests)      |
| Docs     | Swagger / OpenAPI via swagger-jsdoc + swagger-ui-express |

---

## Data Model

```ts
interface TradeOrder {
    id: string;           // UUID v4, generated server-side
    side: ESide;          // required
    type: EType;          // required
    amount: number;       // max 2 decimal places, required
    price: number;        // max 5 decimal places, required
    status: EStatus;      // defaults to 'open', required
    pair: string;         // trading pair, restricted to BTCUSD | EURUSD | ETHUSD
    category: string;     // computed: "MARKET ORDER" | "LIMIT ORDER" | "STOP ORDER" | "SELL ORDER"
    createdAt: string;    // ISO-8601, generated server-side
    updatedAt: string;    // ISO-8601, generated server-side
}

enum ESide {
    BUY = 'buy',
    SELL = 'sell'
}

enum EType {
    LIMIT = 'limit',
    MARKET = 'market',
    STOP = 'stop'
}

enum EStatus {
    OPEN = 'open',
    CANCELLED = 'cancelled',
    EXECUTED = 'executed'
}
```

**Category derivation logic (backend):**
```
if side === 'sell' → "SELL ORDER"
else if type === 'market' → "MARKET ORDER"
else if type === 'limit' → "LIMIT ORDER"
else if type === 'stop' → "STOP ORDER"
```

**Market prices (constants for validation):**
```ts
BTCUSD: 100150.4
EURUSD: 1.035
ETHUSD: 3310
```

---

## API Design

### `GET /trade_orders`

Returns paginated, sorted list of orders.

**Query parameters:**

| Param     | Type    | Default     | Description                                      |
|-----------|---------|-------------|--------------------------------------------------|
| page      | integer | 1           | Page number                                      |
| limit     | integer | 10          | Items per page                                   |
| sortBy    | string  | createdAt   | One of: pair, side, type, amount, price, status, category, createdAt |
| sortOrder | string  | desc        | `asc` or `desc`                                  |

**Success response** — `200 OK`:
```json
{
    "data": [ ...TradeOrder[] ],
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
}
```

### `GET /trade_orders/:id`

Returns a single order by ID.

**Success response** — `200 OK`:
```json
{
    "id": "uuid",
    "side": "buy",
    "type": "limit",
    "amount": 1.25,
    "price": 99000,
    "status": "open",
    "pair": "BTCUSD",
    "category": "LIMIT ORDER",
    "createdAt": "2026-04-10T12:00:00.000Z",
    "updatedAt": "2026-04-10T12:00:00.000Z"
}
```

**Not found** — `404`:
```json
{ "error": "Trade order not found" }
```

### `POST /trade_orders`

**Request body:**
```json
{
    "side": "buy",
    "type": "limit",
    "amount": 1.25,
    "price": 99000,
    "pair": "BTCUSD"
}
```

- `status` defaults to `"open"` if not provided
- `id`, `category`, `createdAt`, `updatedAt` are generated server-side
- Price is validated against market price for limit/stop orders

**Success response** — `201 Created`:
```json
{
    "id": "uuid",
    "side": "buy",
    "type": "limit",
    "amount": 1.25,
    "price": 99000,
    "status": "open",
    "pair": "BTCUSD",
    "category": "LIMIT ORDER",
    "createdAt": "2026-04-10T12:00:00.000Z",
    "updatedAt": "2026-04-10T12:00:00.000Z"
}
```

**Validation errors** — `400 Bad Request`:
```json
{
    "error": "Validation failed",
    "details": [
        { "field": "price", "message": "Buy limit price must be lower than current market price (100150.4) for BTCUSD" }
    ]
}
```

### `PATCH /trade_orders/:id`

Partial update of an existing order. All fields are optional.

**Request body:**
```json
{
    "amount": 2.5,
    "status": "executed"
}
```

**Success response** — `200 OK`: Returns full updated TradeOrder.

**Validation errors** — `400 Bad Request`: Same format as POST.

**Not found** — `404`: Same format as GET by ID.

### `DELETE /trade_orders/:id`

Soft-deletes an order (sets `deletedAt` timestamp; order no longer appears in GET responses).

**Success response** — `200 OK`: Returns the deleted TradeOrder.

**Not found** — `404`: Same format as GET by ID.

### Error Response Format (all endpoints)

```json
{
    "error": "string describing the error",
    "details": [] // optional, for validation errors
}
```

| Status Code | Usage                                  |
|-------------|----------------------------------------|
| 200         | Successful GET, PATCH, DELETE           |
| 201         | Successful POST (resource created)     |
| 400         | Validation error (bad input)           |
| 404         | Resource or route not found            |
| 500         | Unexpected server error                |

---

## Validation Rules (Backend)

### Basic Field Validation

| Field  | Rules |
|--------|-------|
| side   | Required, must be `'buy'` or `'sell'` |
| type   | Required, must be `'limit'`, `'market'`, or `'stop'` |
| amount | Required, must be a positive number, max 2 decimal places |
| price  | Required, must be a positive number, max 5 decimal places |
| pair   | Required, must be one of: `BTCUSD`, `EURUSD`, `ETHUSD` |
| status | Optional (defaults to `'open'`), must be `'open'`, `'cancelled'`, or `'executed'` if provided |

### Price vs Market Validation (Limit and Stop Orders)

For limit and stop orders, the price is validated against a hardcoded market price for each pair:

| Side | Type   | Rule                    | Example (BTCUSD, market = 100150.4) |
|------|--------|-------------------------|--------------------------------------|
| buy  | limit  | price < market price    | 99000 is valid, 101000 is rejected   |
| sell | limit  | price > market price    | 101000 is valid, 99000 is rejected   |
| buy  | stop   | price > market price    | 101000 is valid, 99000 is rejected   |
| sell | stop   | price < market price    | 99000 is valid, 101000 is rejected   |
| any  | market | No price-vs-market check| Any positive price is valid          |

---

## Design Decisions

### Backend

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Language | TypeScript | Type safety, shared model understanding with Angular, catches bugs at compile time |
| Framework | Express | Lightweight, minimal boilerplate, widely understood |
| Storage | In-memory `Map` | No DB setup overhead, sufficient for a challenge/demo scope, fast lookups by UUID key |
| Architecture | Layered (Route → Controller → Service → Store) | Separation of concerns, each layer has a single responsibility, easy to swap the store for a real DB later |
| Validation | Middleware + manual checks | No heavy library needed; keeps dependencies minimal |
| ID generation | UUID v4 (`crypto.randomUUID`) | Native Node.js, no external dependency, globally unique |
| Dev runner | `ts-node` + `nodemon` | Fast iteration without a build step during development |
| Category field | Computed on read, not stored | Derived from `side`/`type`, avoids data duplication and inconsistency |
| Soft delete | `deletedAt` timestamp | Preserves data for potential audit; filtered out of GET responses |
| Testing | Jest + ts-jest | Industry standard for TypeScript backend testing |
| API docs | Swagger via swagger-jsdoc | Auto-generated from JSDoc annotations in routes |

### Frontend

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | Angular 16 | Requirement; mature ecosystem with built-in DI, routing, forms, HTTP |
| Table display | Angular Material Table | Native Angular ecosystem, built-in sorting, accessibility, consistent with Material Design |
| Styling | Tailwind CSS | Utility-first for layout/spacing/custom styles; Material handles complex component styling |
| State management | Service + BehaviorSubject | Overkill to add NgRx for 1 entity; a simple service with RxJS is sufficient |
| Forms | Reactive Forms | Better validation control, testable, type-safe with Angular 16 typed forms |
| Notifications | Angular Material Snackbar | Built into Material, consistent UX, no extra dependency |
| Architecture | Feature modules (trades) + Core + Shared | Standard Angular modularity; lazy-loadable, clear boundaries |
| API URL config | `environment.ts` | Standard Angular pattern for environment-specific configuration |
| Edit UX | Dialog (MatDialog) | Click a row → dialog with edit form; avoids full page navigation for quick edits |
| Pair selection | mat-select dropdown | Restricts input to valid pairs (BTCUSD, EURUSD, ETHUSD) |

### Cross-Cutting

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Monorepo | Single repo, two top-level folders (`backend/`, `frontend/`) | Simpler for a challenge scope, one clone to run everything |
| CORS | Enabled on backend for `localhost:4200` | Required for Angular dev server to call Express API |
| Data contract | Backend delivers display-ready data | Per requirements; frontend is a thin presentation layer |

---

## Folder Structure

### Backend

```
backend/
├── src/
│   ├── __tests__/
│   │   ├── trade-order.service.test.ts    # Service logic unit tests
│   │   └── validation.middleware.test.ts  # Validation + price check tests
│   ├── constants/
│   │   └── market-prices.ts              # Market prices + valid pairs
│   ├── controllers/
│   │   └── trade-order.controller.ts     # Request/response handling
│   ├── services/
│   │   └── trade-order.service.ts        # Business logic, category derivation
│   ├── store/
│   │   └── trade-order.store.ts          # In-memory Map operations
│   ├── routes/
│   │   └── trade-order.routes.ts         # Route definitions + Swagger JSDoc
│   ├── middlewares/
│   │   ├── error-handler.middleware.ts   # Global error handler
│   │   └── validation.middleware.ts      # Request validation + price-vs-market
│   ├── models/
│   │   └── trade-order.model.ts          # Interfaces, enums, types
│   ├── seed/
│   │   └── trade-order.seed.ts           # Sample data for startup
│   ├── utils/
│   ├── app.ts                            # Express app setup, middleware registration
│   └── swagger.ts                        # Swagger/OpenAPI configuration
├── jest.config.ts
├── package.json
├── tsconfig.json
└── nodemon.json
```

**Layer responsibilities:**
- **Routes** → Map HTTP verbs/paths to controller methods
- **Controllers** → Parse request, call service, format response
- **Services** → Business logic (category computation, timestamps, sorting, pagination)
- **Store** → CRUD operations on the in-memory Map (data access layer)
- **Constants** → Market prices and valid trading pairs
- **Models** → Shared TypeScript interfaces and enums
- **Middlewares** → Cross-cutting: error handling, field validation, price-vs-market validation
- **Seed** → Initial data population on app startup
- **Tests** → Jest unit tests for services and middlewares

### Frontend

```
frontend/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   └── services/
│   │   │       └── trade-order.service.ts       # HTTP calls (GET, POST, PATCH, DELETE)
│   │   ├── features/
│   │   │   └── trades/
│   │   │       ├── trade-list/
│   │   │       │   ├── trade-list.component.ts
│   │   │       │   ├── trade-list.component.html
│   │   │       │   └── trade-list.component.scss
│   │   │       ├── trade-create/
│   │   │       │   ├── trade-create.component.ts
│   │   │       │   ├── trade-create.component.html
│   │   │       │   └── trade-create.component.scss
│   │   │       ├── trade-detail-dialog/
│   │   │       │   └── trade-detail-dialog.component.ts   # Edit dialog (inline template)
│   │   │       ├── trades-routing.module.ts
│   │   │       └── trades.module.ts
│   │   ├── shared/
│   │   │   └── models/
│   │   │       └── trade-order.model.ts         # Interfaces/enums mirroring backend
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   ├── app.module.ts
│   │   └── app-routing.module.ts
│   ├── environments/
│   │   ├── environment.ts                       # API_URL = http://localhost:3000
│   │   └── environment.prod.ts
│   ├── styles.scss                              # Tailwind imports + Material theme
│   └── index.html
├── angular.json
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

**Module responsibilities:**
- **Core** → Singleton services (HTTP service), provided in root
- **Features/trades** → Trade-specific components and routing, lazy-loaded
- **Shared** → Models, pipes, common components reusable across features

---

## Frontend Component Details

### Trade List (`/trades`)
- Angular Material Table with columns: Pair, Side, Type, Amount, Price, Status, Category, Created At
- Server-side sorting via `matSort` (sends `sortBy`/`sortOrder` query params to API)
- Pagination via `mat-paginator` (page, limit)
- Click a row → opens Trade Detail Dialog for viewing/editing
- Manual refresh button to re-fetch data
- "New Trade" button links to `/trades/new`
- Empty state message when no trades exist
- Loading state with opacity reduction on table

### Trade Create (`/trades/new`)
- Reactive form with fields:
  - Side (mat-select dropdown: Buy / Sell)
  - Type (mat-select dropdown: Limit / Market / Stop)
  - Amount (number input, max 2 decimals)
  - Price (number input, max 5 decimals)
  - Pair (mat-select dropdown: BTC/USD, EUR/USD, ETH/USD)
  - Status (mat-select dropdown, defaults to Open)
- Frontend validation mirrors backend rules (required fields, decimal precision)
- Submit → POST → Success snackbar → Redirect to `/trades`
- Error → Error snackbar with message from backend
- Cancel button → Navigate back to `/trades`

### Trade Detail Dialog
- Opens as MatDialog when clicking a row in the trade list
- Displays all trade fields in an editable form
- Same dropdown options as create form (Side, Type, Pair, Status)
- Save → PATCH `/trade_orders/:id` → Closes dialog and refreshes table
- Delete → DELETE `/trade_orders/:id` → Closes dialog and refreshes table
- Cancel → Closes dialog without changes

---

## Unit Tests (Backend)

37 tests across two test files:

### `validation.middleware.test.ts`
- Valid/invalid limit buy/sell orders (price vs market)
- Valid/invalid stop buy/sell orders (price vs market)
- Market order passthrough (no price check)
- Invalid pair rejection
- Missing required fields
- Invalid type/side values
- Negative amount rejection
- Excessive decimal places rejection
- Direct `validatePriceVsMarket()` function tests

### `trade-order.service.test.ts`
- `createOrder`: returns correct shape with computed category, default status
- `computeCategory`: all 6 side/type combinations via `it.each`
- `getAllOrders`: pagination (page 1 and page 2), string field sorting
- `getOrderById`: found and not found cases
- `updateOrder`: field updates and not found case
- `deleteOrder`: soft-delete behavior (excluded from getAll)

---

## Explicitly Out of Scope

- **Authentication / Authorization** — No JWT, no user sessions, no role-based access
- **Persistent database** — No PostgreSQL, MongoDB, or any disk-based storage
- **Real-time updates** — No WebSockets, SSE, or polling
- **Order execution engine** — No matching, no fills, no market simulation
- **Trade history / Audit log** — No change tracking beyond `updatedAt`
- **User management** — No user model, no multi-tenancy
- **Deployment / Containerization** — No Docker, no CI/CD pipeline
- **API versioning** — Single version, no `/v1/` prefix
- **Rate limiting / Throttling** — No request rate controls
- **Logging framework** — Console-level logging only
- **E2E tests** — Unit tests only for backend
- **Internationalization (i18n)** — English only

---

## Running the Project

```bash
# Backend (runs on :3000)
cd backend
npm install
npm run dev

# Frontend (runs on :4200)
cd frontend
npm install
ng serve

# Run backend tests
cd backend
npm test

# Swagger API docs
# Available at http://localhost:3000/api-docs when backend is running
```
