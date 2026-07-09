import { Response } from 'express';
import { ApiResponse, ApiError } from '@tijarti/shared';
import { v4 as uuidv4 } from 'uuid';

export function successResponse<T>(res: Response, data: T, statusCode = 200) {
  const response: ApiResponse<T> = {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      request_id: uuidv4(),
    },
  };
  return res.status(statusCode).json(response);
}

export function errorResponse(
  res: Response,
  code: string,
  message: string,
  statusCode = 400,
  details?: any[]
) {
  const response: ApiResponse = {
    success: false,
    error: {
      code,
      message,
      details,
    },
    meta: {
      timestamp: new Date().toISOString(),
      request_id: uuidv4(),
    },
  };
  return res.status(statusCode).json(response);
}
