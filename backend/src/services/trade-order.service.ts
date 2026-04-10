import crypto from 'crypto';
import {
  TradeOrder,
  StoredTradeOrder,
  CreateTradeOrderDto,
  UpdateTradeOrderDto,
  ESide,
  EType,
  EStatus,
  TradeOrderQueryParams,
  TradeOrderSortField,
  PaginatedResponse,
} from '../models/trade-order.model';
import * as store from '../store/trade-order.store';

const SIDE_CATEGORY_MAP: Partial<Record<ESide, string>> = {
  [ESide.SELL]: 'SELL ORDER',
};

const TYPE_CATEGORY_MAP: Record<EType, string> = {
  [EType.MARKET]: 'MARKET ORDER',
  [EType.LIMIT]: 'LIMIT ORDER',
  [EType.STOP]: 'STOP ORDER',
};

function computeCategory(side: ESide, type: EType): string {
  return SIDE_CATEGORY_MAP[side] ?? TYPE_CATEGORY_MAP[type];
}

/**
 * Converts a stored record into the full TradeOrder shape
 * by attaching the computed category.
 */
function toTradeOrder(stored: StoredTradeOrder): TradeOrder {
  return {
    ...stored,
    category: computeCategory(stored.side, stored.type),
  };
}

const NUMERIC_FIELDS: Set<TradeOrderSortField> = new Set(['amount', 'price']);

function compareOrders(
  a: TradeOrder,
  b: TradeOrder,
  sortBy: TradeOrderSortField,
  sortOrder: 'asc' | 'desc',
): number {
  const dir = sortOrder === 'asc' ? 1 : -1;

  if (NUMERIC_FIELDS.has(sortBy)) {
    return dir * ((a[sortBy] as number) - (b[sortBy] as number));
  }

  return dir * String(a[sortBy]).localeCompare(String(b[sortBy]));
}

export function getAllOrders(
  params: TradeOrderQueryParams,
): PaginatedResponse<TradeOrder> {
  const { page, limit, sortBy, sortOrder } = params;

  const stored = store.getAll();
  const all = stored.map(toTradeOrder);

  all.sort((a, b) => compareOrders(a, b, sortBy, sortOrder));

  const total = all.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const start = (page - 1) * limit;
  const data = all.slice(start, start + limit);

  return { data, page, limit, total, totalPages };
}

export function getOrderById(id: string): TradeOrder | undefined {
  const stored = store.getById(id);
  return stored ? toTradeOrder(stored) : undefined;
}

export function createOrder(dto: CreateTradeOrderDto): TradeOrder {
  const now = new Date().toISOString();

  const stored: StoredTradeOrder = {
    id: crypto.randomUUID(),
    side: dto.side,
    type: dto.type,
    amount: dto.amount,
    price: dto.price,
    status: dto.status ?? EStatus.OPEN,
    pair: dto.pair,
    createdAt: now,
    updatedAt: now,
  };

  store.create(stored);

  return toTradeOrder(stored);
}

export function updateOrder(id: string, dto: UpdateTradeOrderDto): TradeOrder | undefined {
  const existing = store.getById(id);
  if (!existing) return undefined;

  const merged: Partial<StoredTradeOrder> = {
    ...dto,
    updatedAt: new Date().toISOString(),
  };

  const updated = store.update(id, merged);
  return updated ? toTradeOrder(updated) : undefined;
}

export function deleteOrder(id: string): TradeOrder | undefined {
  const deleted = store.softDelete(id);
  return deleted ? toTradeOrder(deleted) : undefined;
}
