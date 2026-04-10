import { Request, Response, NextFunction } from 'express';
import { HTTP_STATUS, HTTP_MESSAGES } from '../utils/http-status.util';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error(`[Error] ${err.message}`, err.stack);

  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    error: HTTP_MESSAGES[HTTP_STATUS.INTERNAL_SERVER_ERROR],
    details: [{ field: 'server', message: err.message }],
  });
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(HTTP_STATUS.NOT_FOUND).json({
    error: HTTP_MESSAGES[HTTP_STATUS.NOT_FOUND],
    details: [{ field: 'path', message: 'The requested resource was not found' }],
  });
}
