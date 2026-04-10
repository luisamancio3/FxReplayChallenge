import { ESide, EType, EStatus, CreateTradeOrderDto } from '../models/trade-order.model';
import * as tradeOrderService from '../services/trade-order.service';

const seedOrders: CreateTradeOrderDto[] = [
  {
    side: ESide.BUY,
    type: EType.MARKET,
    amount: 1.5,
    price: 100150.4,
    pair: 'BTCUSD',
    status: EStatus.OPEN,
  },
  {
    side: ESide.SELL,
    type: EType.LIMIT,
    amount: 0.75,
    price: 100200.0,
    pair: 'BTCUSD',
    status: EStatus.OPEN,
  },
  {
    side: ESide.BUY,
    type: EType.LIMIT,
    amount: 100.0,
    price: 3200.5,
    pair: 'ETHUSD',
    status: EStatus.EXECUTED,
  },
  {
    side: ESide.SELL,
    type: EType.MARKET,
    amount: 50.25,
    price: 3310.0,
    pair: 'ETHUSD',
    status: EStatus.CANCELLED,
  },
  {
    side: ESide.BUY,
    type: EType.STOP,
    amount: 200.0,
    price: 1.04,
    pair: 'EURUSD',
    status: EStatus.OPEN,
  },
  {
    side: ESide.SELL,
    type: EType.STOP,
    amount: 500.0,
    price: 1.03,
    pair: 'EURUSD',
    status: EStatus.EXECUTED,
  },
  {
    side: ESide.BUY,
    type: EType.LIMIT,
    amount: 10.0,
    price: 99000.0,
    pair: 'BTCUSD',
    status: EStatus.OPEN,
  },
  {
    side: ESide.SELL,
    type: EType.MARKET,
    amount: 25.5,
    price: 1.035,
    pair: 'EURUSD',
    status: EStatus.OPEN,
  },
];

export function seedTradeOrders(): void {
  for (const dto of seedOrders) {
    tradeOrderService.createOrder(dto);
  }
  console.log(`[Seed] Populated ${seedOrders.length} trade orders`);
}
