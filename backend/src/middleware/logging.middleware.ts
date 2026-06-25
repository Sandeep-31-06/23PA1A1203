import { Request, Response, NextFunction } from 'express';
import { Log } from '../logger';
import { STACK_TYPES, LOG_LEVELS, BACKEND_PACKAGES } from '../config/constants';

export function loggingMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();
  const { method, originalUrl } = req;

  // Log incoming request
  Log(
    STACK_TYPES.BACKEND,
    LOG_LEVELS.INFO,
    BACKEND_PACKAGES.MIDDLEWARE,
    `Incoming request: ${method} ${originalUrl}`,
  );

  // Hook into response finish event
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const { statusCode } = res;

    // Choose log level based on response code
    let level: (typeof LOG_LEVELS)[keyof typeof LOG_LEVELS] = LOG_LEVELS.INFO;
    if (statusCode >= 500) {
      level = LOG_LEVELS.ERROR;
    } else if (statusCode >= 400) {
      level = LOG_LEVELS.WARN;
    }

    Log(
      STACK_TYPES.BACKEND,
      level,
      BACKEND_PACKAGES.MIDDLEWARE,
      `Request processed: ${method} ${originalUrl} - ${statusCode} (${duration}ms)`,
    );
  });

  next();
}
