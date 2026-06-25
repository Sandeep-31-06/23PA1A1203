import { Request, Response, NextFunction } from 'express';
import axios, { AxiosError } from 'axios';
import { Log } from '../logger';
import { STACK_TYPES, LOG_LEVELS, BACKEND_PACKAGES } from '../config/constants';

/**
 * Custom application-level error class
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly details: unknown;

  constructor(message: string, statusCode: number = 500, details: unknown = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Global Error Handler Middleware for Express
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let details: unknown = null;
  let errorType = 'UnknownError';
  const errorStack = err instanceof Error ? err.stack : undefined;

  // 1. Handle Axios errors
  if (axios.isAxiosError(err)) {
    const axiosError = err as AxiosError<{ message?: string }>;
    statusCode = axiosError.response?.status || 502; // Bad Gateway if external API fails
    message = `External service API error: ${axiosError.message}`;
    details = {
      url: axiosError.config?.url,
      method: axiosError.config?.method?.toUpperCase(),
      responseBody: axiosError.response?.data,
    };
    errorType = 'AxiosError';
  }
  // 2. Handle Custom App Errors
  else if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
    errorType = 'AppError';
  }
  // 3. Handle standard JavaScript errors or validation errors
  else if (err instanceof Error) {
    if (err.name === 'ValidationError') {
      statusCode = 400;
      message = err.message;
      errorType = 'ValidationError';
    } else {
      statusCode = 500;
      message = err.message;
      errorType = 'StandardError';
    }
  }

  // Log the error using our custom logger
  const logMessage = `Error Type: ${errorType} | Status: ${statusCode} | Message: ${message} | Details: ${
    details ? JSON.stringify(details) : 'None'
  } | Stack: ${errorStack || 'No Stack Trace'}`;

  // Log error using custom logger
  Log(
    STACK_TYPES.BACKEND,
    statusCode >= 500 ? LOG_LEVELS.ERROR : LOG_LEVELS.WARN,
    BACKEND_PACKAGES.HANDLER,
    logMessage,
  );

  // Send uniform response
  res.status(statusCode).json({
    status: 'error',
    statusCode,
    message,
    ...(details ? { details } : {}),
    ...(process.env.NODE_ENV === 'development' ? { stack: errorStack } : {}),
  });
}

