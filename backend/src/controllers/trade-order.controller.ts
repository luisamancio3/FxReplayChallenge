import { Request, Response, NextFunction } from 'express';
import * as tradeOrderService from '../services/trade-order.service';
import {
  CreateTradeOrderDto,
  UpdateTradeOrderDto,
  TradeOrderSortField,
  TradeOrderQueryParams,
} from '../models/trade-order.model';
import { HTTP_STATUS } from '../utils/http-status.util';

const ALLOWED_SORT_FIELDS: Set<string> = new Set<TradeOrderSortField>([
  'pair',
  'side',
  'type',
  'amount',
  'price',
  'status',
  'category',
  'createdAt',
]);

export function getAll(req: Request, res: Response, next: NextFunction): void {
  try {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 10));

    const rawSortBy = req.query.sortBy as string;
    const sortBy: TradeOrderSortField = ALLOWED_SORT_FIELDS.has(rawSortBy)
      ? (rawSortBy as TradeOrderSortField)
      : 'createdAt';

    const rawSortOrder = req.query.sortOrder as string;
    const sortOrder: 'asc' | 'desc' =
      rawSortOrder === 'asc' || rawSortOrder === 'desc' ? rawSortOrder : 'desc';

    const params: TradeOrderQueryParams = { page, limit, sortBy, sortOrder };
    const result = tradeOrderService.getAllOrders(params);
    res.status(HTTP_STATUS.OK).json(result);
  } catch (err) {
    next(err);
  }
}

export function getById(req: Request, res: Response, next: NextFunction): void {
  try {
    const id = req.params.id as string;
    const order = tradeOrderService.getOrderById(id);
    if (!order) {
      res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Trade order not found' });
      return;
    }
    res.status(HTTP_STATUS.OK).json(order);
  } catch (err) {
    next(err);
  }
}

export function create(req: Request, res: Response, next: NextFunction): void {
  try {
    const dto: CreateTradeOrderDto = {
      side: req.body.side,
      type: req.body.type,
      amount: req.body.amount,
      price: req.body.price,
      pair: req.body.pair,
      status: req.body.status,
    };

    const order = tradeOrderService.createOrder(dto);
    res.status(HTTP_STATUS.CREATED).json(order);
  } catch (err) {
    next(err);
  }
}

export function update(req: Request, res: Response, next: NextFunction): void {
  try {
    const id = req.params.id as string;
    const dto: UpdateTradeOrderDto = {};
    const fields: (keyof UpdateTradeOrderDto)[] = ['side', 'type', 'amount', 'price', 'pair', 'status'];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        (dto as Record<string, unknown>)[field] = req.body[field];
      }
    }

    const order = tradeOrderService.updateOrder(id, dto);
    if (!order) {
      res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Trade order not found' });
      return;
    }
    res.status(HTTP_STATUS.OK).json(order);
  } catch (err) {
    next(err);
  }
}

export function remove(req: Request, res: Response, next: NextFunction): void {
  try {
    const id = req.params.id as string;
    const order = tradeOrderService.deleteOrder(id);
    if (!order) {
      res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Trade order not found' });
      return;
    }
    res.status(HTTP_STATUS.OK).json(order);
  } catch (err) {
    next(err);
  }
}
