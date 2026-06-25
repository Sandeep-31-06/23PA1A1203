import { Request, Response, NextFunction } from 'express';
/**
 * Custom application-level error class
 */
export declare class AppError extends Error {
    readonly statusCode: number;
    readonly details: unknown;
    constructor(message: string, statusCode?: number, details?: unknown);
}
/**
 * Global Error Handler Middleware for Express
 */
export declare function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void;
