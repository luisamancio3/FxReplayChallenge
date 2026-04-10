import { ESide, EType, EStatus } from '../models/trade-order.model';
import * as service from '../services/trade-order.service';
import * as store from '../store/trade-order.store';

beforeEach(() => {
  store.clear();
});

describe('createOrder', () => {
  it('returns an order with computed category', () => {
    const order = service.createOrder({
      side: ESide.BUY,
      type: EType.LIMIT,
      amount: 1,
      price: 100,
      pair: 'BTCUSD',
    });

    expect(order.id).toBeDefined();
    expect(order.side).toBe('buy');
    expect(order.type).toBe('limit');
    expect(order.category).toBe('LIMIT ORDER');
    expect(order.status).toBe('open');
    expect(order.createdAt).toBeDefined();
  });

  it('defaults status to open when not provided', () => {
    const order = service.createOrder({
      side: ESide.SELL,
      type: EType.MARKET,
      amount: 5,
      price: 200,
      pair: 'ETHUSD',
    });

    expect(order.status).toBe('open');
  });

  it('uses provided status', () => {
    const order = service.createOrder({
      side: ESide.BUY,
      type: EType.MARKET,
      amount: 1,
      price: 100,
      pair: 'EURUSD',
      status: EStatus.EXECUTED,
    });

    expect(order.status).toBe('executed');
  });
});

describe('computeCategory (via createOrder)', () => {
  const cases: Array<{ side: ESide; type: EType; expected: string }> = [
    { side: ESide.BUY, type: EType.LIMIT, expected: 'LIMIT ORDER' },
    { side: ESide.BUY, type: EType.MARKET, expected: 'MARKET ORDER' },
    { side: ESide.BUY, type: EType.STOP, expected: 'STOP ORDER' },
    { side: ESide.SELL, type: EType.LIMIT, expected: 'SELL ORDER' },
    { side: ESide.SELL, type: EType.MARKET, expected: 'SELL ORDER' },
    { side: ESide.SELL, type: EType.STOP, expected: 'SELL ORDER' },
  ];

  it.each(cases)(
    'returns "$expected" for side=$side type=$type',
    ({ side, type, expected }) => {
      const order = service.createOrder({
        side,
        type,
        amount: 1,
        price: 100,
        pair: 'BTCUSD',
      });
      expect(order.category).toBe(expected);
    },
  );
});

describe('getAllOrders', () => {
  it('returns paginated results', () => {
    for (let i = 0; i < 5; i++) {
      service.createOrder({
        side: ESide.BUY,
        type: EType.LIMIT,
        amount: i + 1,
        price: 100,
        pair: 'BTCUSD',
      });
    }

    const result = service.getAllOrders({
      page: 1,
      limit: 3,
      sortBy: 'amount',
      sortOrder: 'asc',
    });

    expect(result.data).toHaveLength(3);
    expect(result.total).toBe(5);
    expect(result.totalPages).toBe(2);
    expect(result.page).toBe(1);
  });

  it('returns page 2 correctly', () => {
    for (let i = 0; i < 5; i++) {
      service.createOrder({
        side: ESide.BUY,
        type: EType.LIMIT,
        amount: i + 1,
        price: 100,
        pair: 'BTCUSD',
      });
    }

    const result = service.getAllOrders({
      page: 2,
      limit: 3,
      sortBy: 'amount',
      sortOrder: 'asc',
    });

    expect(result.data).toHaveLength(2);
    expect(result.page).toBe(2);
  });

  it('sorts by string fields', () => {
    service.createOrder({ side: ESide.SELL, type: EType.LIMIT, amount: 1, price: 100, pair: 'BTCUSD' });
    service.createOrder({ side: ESide.BUY, type: EType.MARKET, amount: 2, price: 200, pair: 'ETHUSD' });

    const result = service.getAllOrders({
      page: 1,
      limit: 10,
      sortBy: 'side',
      sortOrder: 'asc',
    });

    expect(result.data[0].side).toBe('buy');
    expect(result.data[1].side).toBe('sell');
  });
});

describe('getOrderById', () => {
  it('returns the order when found', () => {
    const created = service.createOrder({
      side: ESide.BUY,
      type: EType.LIMIT,
      amount: 1,
      price: 100,
      pair: 'BTCUSD',
    });

    const found = service.getOrderById(created.id);
    expect(found).toBeDefined();
    expect(found!.id).toBe(created.id);
  });

  it('returns undefined for non-existent ID', () => {
    expect(service.getOrderById('nonexistent')).toBeUndefined();
  });
});

describe('updateOrder', () => {
  it('updates fields and returns updated order', () => {
    const created = service.createOrder({
      side: ESide.BUY,
      type: EType.LIMIT,
      amount: 1,
      price: 100,
      pair: 'BTCUSD',
    });

    const updated = service.updateOrder(created.id, { amount: 99 });
    expect(updated).toBeDefined();
    expect(updated!.amount).toBe(99);
    expect(updated!.side).toBe('buy');
  });

  it('returns undefined for non-existent ID', () => {
    expect(service.updateOrder('nonexistent', { amount: 1 })).toBeUndefined();
  });
});

describe('deleteOrder', () => {
  it('soft-deletes an order so it no longer appears in getAll', () => {
    const created = service.createOrder({
      side: ESide.BUY,
      type: EType.LIMIT,
      amount: 1,
      price: 100,
      pair: 'BTCUSD',
    });

    const deleted = service.deleteOrder(created.id);
    expect(deleted).toBeDefined();
    expect(deleted!.id).toBe(created.id);

    const all = service.getAllOrders({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' });
    expect(all.data.find((o) => o.id === created.id)).toBeUndefined();
  });

  it('returns undefined for non-existent ID', () => {
    expect(service.deleteOrder('nonexistent')).toBeUndefined();
  });
});
