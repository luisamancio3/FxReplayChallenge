export enum ESide {
  BUY = 'buy',
  SELL = 'sell',
}

export enum EType {
  LIMIT = 'limit',
  MARKET = 'market',
  STOP = 'stop',
}

export enum EStatus {
  OPEN = 'open',
  CANCELLED = 'cancelled',
  EXECUTED = 'executed',
}

export interface TradeOrder {
  id: string;
  side: ESide;
  type: EType;
  amount: number;
  price: number;
  status: EStatus;
  pair: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * The shape stored in the in-memory Map.
 * `category` is computed on read, so it is excluded from storage.
 */
export type StoredTradeOrder = Omit<TradeOrder, 'category'> & { deletedAt?: string };

export interface CreateTradeOrderDto {
  side: ESide;
  type: EType;
  amount: number;
  price: number;
  pair: string;
  status?: EStatus;
}

export interface UpdateTradeOrderDto {
  side?: ESide;
  type?: EType;
  amount?: number;
  price?: number;
  pair?: string;
  status?: EStatus;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ErrorResponse {
  error: string;
  details: ValidationError[];
}

export type TradeOrderSortField =
  | 'pair'
  | 'side'
  | 'type'
  | 'amount'
  | 'price'
  | 'status'
  | 'category'
  | 'createdAt';

export interface TradeOrderQueryParams {
  page: number;
  limit: number;
  sortBy: TradeOrderSortField;
  sortOrder: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
