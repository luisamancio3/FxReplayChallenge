import { Request, Response, NextFunction } from 'express';
import { ESide, EType, EStatus, ValidationError } from '../models/trade-order.model';
import { HTTP_STATUS, HTTP_MESSAGES } from '../utils/http-status.util';
import { MARKET_PRICES, VALID_PAIRS } from '../constants/market-prices';

const VALID_SIDES = Object.values(ESide);
const VALID_TYPES = Object.values(EType);
const VALID_STATUSES = Object.values(EStatus);

function countDecimalPlaces(value: number): number {
  const str = String(value);
  const dotIndex = str.indexOf('.');
  if (dotIndex === -1) return 0;
  return str.length - dotIndex - 1;
}

/**
 * Validates price against the market price for the given pair, side, and type.
 * - limit buy: price must be < market price
 * - limit sell: price must be > market price
 * - stop buy: price must be > market price
 * - stop sell: price must be < market price
 * - market: no price-vs-market check
 */
export function validatePriceVsMarket(
  side: string,
  type: string,
  price: number,
  pair: string,
): string | null {
  if (type === EType.MARKET) return null;

  const marketPrice = MARKET_PRICES[pair];
  if (marketPrice === undefined) return null;

  if (type === EType.LIMIT && side === ESide.BUY && price >= marketPrice) {
    return `Buy limit price must be lower than current market price (${marketPrice}) for ${pair}`;
  }
  if (type === EType.LIMIT && side === ESide.SELL && price <= marketPrice) {
    return `Sell limit price must be higher than current market price (${marketPrice}) for ${pair}`;
  }
  if (type === EType.STOP && side === ESide.BUY && price <= marketPrice) {
    return `Buy stop price must be higher than current market price (${marketPrice}) for ${pair}`;
  }
  if (type === EType.STOP && side === ESide.SELL && price >= marketPrice) {
    return `Sell stop price must be lower than current market price (${marketPrice}) for ${pair}`;
  }

  return null;
}

export function validateCreateTradeOrder(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const errors: ValidationError[] = [];
  const { side, type, amount, price, pair, status } = req.body;

  // side: required, must be 'buy' or 'sell'
  if (side === undefined || side === null || side === '') {
    errors.push({ field: 'side', message: 'side is required' });
  } else if (!VALID_SIDES.includes(side)) {
    errors.push({
      field: 'side',
      message: `side must be one of: ${VALID_SIDES.join(', ')}`,
    });
  }

  // type: required, must be 'limit', 'market', or 'stop'
  if (type === undefined || type === null || type === '') {
    errors.push({ field: 'type', message: 'type is required' });
  } else if (!VALID_TYPES.includes(type)) {
    errors.push({
      field: 'type',
      message: `type must be one of: ${VALID_TYPES.join(', ')}`,
    });
  }

  // amount: required, positive number, max 2 decimal places
  if (amount === undefined || amount === null) {
    errors.push({ field: 'amount', message: 'amount is required' });
  } else if (typeof amount !== 'number' || isNaN(amount)) {
    errors.push({ field: 'amount', message: 'amount must be a number' });
  } else if (amount <= 0) {
    errors.push({ field: 'amount', message: 'amount must be a positive number' });
  } else if (countDecimalPlaces(amount) > 2) {
    errors.push({
      field: 'amount',
      message: 'amount must have at most 2 decimal places',
    });
  }

  // price: required, positive number, max 5 decimal places
  if (price === undefined || price === null) {
    errors.push({ field: 'price', message: 'price is required' });
  } else if (typeof price !== 'number' || isNaN(price)) {
    errors.push({ field: 'price', message: 'price must be a number' });
  } else if (price <= 0) {
    errors.push({ field: 'price', message: 'price must be a positive number' });
  } else if (countDecimalPlaces(price) > 5) {
    errors.push({
      field: 'price',
      message: 'price must have at most 5 decimal places',
    });
  }

  // pair: required, must be one of VALID_PAIRS
  if (pair === undefined || pair === null || pair === '') {
    errors.push({ field: 'pair', message: 'pair is required' });
  } else if (typeof pair !== 'string') {
    errors.push({ field: 'pair', message: 'pair must be a string' });
  } else if (!VALID_PAIRS.includes(pair)) {
    errors.push({
      field: 'pair',
      message: `pair must be one of: ${VALID_PAIRS.join(', ')}`,
    });
  }

  // status: optional, if provided must be valid
  if (status !== undefined && status !== null && status !== '') {
    if (!VALID_STATUSES.includes(status)) {
      errors.push({
        field: 'status',
        message: `status must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }
  }

  if (errors.length > 0) {
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      error: HTTP_MESSAGES[HTTP_STATUS.BAD_REQUEST],
      details: errors,
    });
    return;
  }

  // Price vs market validation (only when all basic checks passed)
  const priceError = validatePriceVsMarket(side, type, price, pair);
  if (priceError) {
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      error: HTTP_MESSAGES[HTTP_STATUS.BAD_REQUEST],
      details: [{ field: 'price', message: priceError }],
    });
    return;
  }

  next();
}

export function validateUpdateTradeOrder(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const errors: ValidationError[] = [];
  const { side, type, amount, price, pair, status } = req.body;

  const hasField =
    side !== undefined ||
    type !== undefined ||
    amount !== undefined ||
    price !== undefined ||
    pair !== undefined ||
    status !== undefined;

  if (!hasField) {
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      error: HTTP_MESSAGES[HTTP_STATUS.BAD_REQUEST],
      details: [{ field: 'body', message: 'At least one field must be provided' }],
    });
    return;
  }

  if (side !== undefined) {
    if (!VALID_SIDES.includes(side)) {
      errors.push({
        field: 'side',
        message: `side must be one of: ${VALID_SIDES.join(', ')}`,
      });
    }
  }

  if (type !== undefined) {
    if (!VALID_TYPES.includes(type)) {
      errors.push({
        field: 'type',
        message: `type must be one of: ${VALID_TYPES.join(', ')}`,
      });
    }
  }

  if (amount !== undefined) {
    if (typeof amount !== 'number' || isNaN(amount)) {
      errors.push({ field: 'amount', message: 'amount must be a number' });
    } else if (amount <= 0) {
      errors.push({ field: 'amount', message: 'amount must be a positive number' });
    } else if (countDecimalPlaces(amount) > 2) {
      errors.push({
        field: 'amount',
        message: 'amount must have at most 2 decimal places',
      });
    }
  }

  if (price !== undefined) {
    if (typeof price !== 'number' || isNaN(price)) {
      errors.push({ field: 'price', message: 'price must be a number' });
    } else if (price <= 0) {
      errors.push({ field: 'price', message: 'price must be a positive number' });
    } else if (countDecimalPlaces(price) > 5) {
      errors.push({
        field: 'price',
        message: 'price must have at most 5 decimal places',
      });
    }
  }

  if (pair !== undefined) {
    if (typeof pair !== 'string') {
      errors.push({ field: 'pair', message: 'pair must be a string' });
    } else if (!VALID_PAIRS.includes(pair)) {
      errors.push({
        field: 'pair',
        message: `pair must be one of: ${VALID_PAIRS.join(', ')}`,
      });
    }
  }

  if (status !== undefined) {
    if (!VALID_STATUSES.includes(status)) {
      errors.push({
        field: 'status',
        message: `status must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }
  }

  if (errors.length > 0) {
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      error: HTTP_MESSAGES[HTTP_STATUS.BAD_REQUEST],
      details: errors,
    });
    return;
  }

  // Price vs market validation only when all relevant fields are present in the request body
  if (side !== undefined && type !== undefined && price !== undefined && pair !== undefined) {
    const priceError = validatePriceVsMarket(side, type, price, pair);
    if (priceError) {
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        error: HTTP_MESSAGES[HTTP_STATUS.BAD_REQUEST],
        details: [{ field: 'price', message: priceError }],
      });
      return;
    }
  }

  next();
}
