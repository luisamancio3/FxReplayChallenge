import { Request, Response, NextFunction } from 'express';
import { validateCreateTradeOrder, validatePriceVsMarket } from '../middlewares/validation.middleware';

function mockReqResNext(body: Record<string, unknown>) {
  const req = { body } as Request;
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  } as unknown as Response;
  const next = jest.fn() as NextFunction;
  return { req, res, next };
}

function getErrors(res: Response): Array<{ field: string; message: string }> {
  return (res.json as jest.Mock).mock.calls[0]?.[0]?.details ?? [];
}

describe('validateCreateTradeOrder', () => {
  const validOrder = {
    side: 'buy',
    type: 'limit',
    amount: 1.5,
    price: 99000,
    pair: 'BTCUSD',
  };

  it('passes a valid limit buy order (price < market)', () => {
    const { req, res, next } = mockReqResNext(validOrder);
    validateCreateTradeOrder(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('rejects limit buy with price >= market', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      price: 100200,
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    const errors = getErrors(res);
    expect(errors[0].field).toBe('price');
    expect(errors[0].message).toMatch(/Buy limit price must be lower/);
  });

  it('passes a valid limit sell order (price > market)', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      side: 'sell',
      price: 101000,
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it('rejects limit sell with price <= market', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      side: 'sell',
      price: 99000,
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    const errors = getErrors(res);
    expect(errors[0].message).toMatch(/Sell limit price must be higher/);
  });

  it('passes a valid stop buy order (price > market)', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      type: 'stop',
      price: 101000,
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it('rejects stop buy with price <= market', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      type: 'stop',
      price: 99000,
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    const errors = getErrors(res);
    expect(errors[0].message).toMatch(/Buy stop price must be higher/);
  });

  it('passes a valid stop sell order (price < market)', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      side: 'sell',
      type: 'stop',
      price: 99000,
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it('rejects stop sell with price >= market', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      side: 'sell',
      type: 'stop',
      price: 101000,
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    const errors = getErrors(res);
    expect(errors[0].message).toMatch(/Sell stop price must be lower/);
  });

  it('passes a market order without price-vs-market check', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      type: 'market',
      price: 999999,
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it('rejects an invalid pair', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      pair: 'INVALID',
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    const errors = getErrors(res);
    expect(errors[0].field).toBe('pair');
    expect(errors[0].message).toMatch(/pair must be one of/);
  });

  it('rejects missing required fields', () => {
    const { req, res, next } = mockReqResNext({});
    validateCreateTradeOrder(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    const errors = getErrors(res);
    const fields = errors.map((e) => e.field);
    expect(fields).toContain('side');
    expect(fields).toContain('type');
    expect(fields).toContain('amount');
    expect(fields).toContain('price');
    expect(fields).toContain('pair');
  });

  it('rejects invalid type value', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      type: 'order',
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    const errors = getErrors(res);
    expect(errors[0].field).toBe('type');
    expect(errors[0].message).toMatch(/type must be one of/);
  });

  it('rejects invalid side value', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      side: 'long',
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    const errors = getErrors(res);
    expect(errors[0].field).toBe('side');
  });

  it('rejects negative amount', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      amount: -5,
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).not.toHaveBeenCalled();
    const errors = getErrors(res);
    expect(errors[0].field).toBe('amount');
    expect(errors[0].message).toMatch(/positive/);
  });

  it('rejects price with too many decimal places', () => {
    const { req, res, next } = mockReqResNext({
      ...validOrder,
      price: 99000.123456,
    });
    validateCreateTradeOrder(req, res, next);
    expect(next).not.toHaveBeenCalled();
    const errors = getErrors(res);
    expect(errors[0].field).toBe('price');
    expect(errors[0].message).toMatch(/decimal places/);
  });
});

describe('validatePriceVsMarket', () => {
  it('returns null for market type', () => {
    expect(validatePriceVsMarket('buy', 'market', 999999, 'BTCUSD')).toBeNull();
  });

  it('returns null for unknown pair', () => {
    expect(validatePriceVsMarket('buy', 'limit', 100, 'XYZABC')).toBeNull();
  });

  it('returns error for limit buy at market price (equal)', () => {
    const result = validatePriceVsMarket('buy', 'limit', 100150.4, 'BTCUSD');
    expect(result).toMatch(/Buy limit price must be lower/);
  });

  it('returns error for stop sell at market price (equal)', () => {
    const result = validatePriceVsMarket('sell', 'stop', 100150.4, 'BTCUSD');
    expect(result).toMatch(/Sell stop price must be lower/);
  });
});
