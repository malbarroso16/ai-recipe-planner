import type { ErrorRequestHandler } from 'express';
import { AppError } from '../utils/AppError.js';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res
      .status(err.status)
      .json({ error: { code: err.code, message: err.message, details: err.details } });
  }
  console.error('Unexpected error:', err);
  return res
    .status(500)
    .json({ error: { code: 'INTERNAL', message: 'Something went wrong' } });
};
