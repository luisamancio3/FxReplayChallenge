import { StoredTradeOrder } from '../models/trade-order.model';

const store = new Map<string, StoredTradeOrder>();

export function getAll(): StoredTradeOrder[] {
  return Array.from(store.values()).filter((o) => !o.deletedAt);
}

export function getById(id: string): StoredTradeOrder | undefined {
  const record = store.get(id);
  return record && !record.deletedAt ? record : undefined;
}

export function softDelete(id: string): StoredTradeOrder | undefined {
  const record = store.get(id);
  if (!record || record.deletedAt) return undefined;
  record.deletedAt = new Date().toISOString();
  store.set(id, record);
  return record;
}

export function create(order: StoredTradeOrder): StoredTradeOrder {
  store.set(order.id, order);
  return order;
}

export function update(id: string, fields: Partial<StoredTradeOrder>): StoredTradeOrder | undefined {
  const existing = store.get(id);
  if (!existing) return undefined;
  const merged = { ...existing, ...fields };
  store.set(id, merged);
  return merged;
}

export function clear(): void {
  store.clear();
}

export function count(): number {
  return store.size;
}
