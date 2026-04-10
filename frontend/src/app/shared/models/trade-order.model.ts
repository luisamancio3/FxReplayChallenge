export interface TradeOrder {
  id: string;
  side: 'buy' | 'sell';
  type: 'limit' | 'market' | 'stop';
  amount: number;
  price: number;
  status: 'open' | 'cancelled' | 'executed';
  pair: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTradeOrderRequest {
  side: 'buy' | 'sell';
  type: 'limit' | 'market' | 'stop';
  amount: number;
  price: number;
  pair: string;
  status?: 'open' | 'cancelled' | 'executed';
}

export interface UpdateTradeOrderRequest {
  side?: 'buy' | 'sell';
  type?: 'limit' | 'market' | 'stop';
  amount?: number;
  price?: number;
  pair?: string;
  status?: 'open' | 'cancelled' | 'executed';
}

export interface TradeOrderListResponse {
  data: TradeOrder[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TradeOrderQueryParams {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}
