"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
exports.errorHandler = errorHandler;
const axios_1 = __importDefault(require("axios"));
const logger_1 = require("../logger");
const constants_1 = require("../config/constants");
/**
 * Custom application-level error class
 */
class AppError extends Error {
    statusCode;
    details;
    constructor(message, statusCode = 500, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
        Object.setPrototypeOf(this, new.target.prototype);
    }
}
exports.AppError = AppError;
/**
 * Global Error Handler Middleware for Express
 */
function errorHandler(err, req, res, _next) {
    let statusCode = 500;
    let message = 'Internal Server Error';
    let details = null;
    let errorType = 'UnknownError';
    const errorStack = err instanceof Error ? err.stack : undefined;
    // 1. Handle Axios errors
    if (axios_1.default.isAxiosError(err)) {
        const axiosError = err;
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
        }
        else {
            statusCode = 500;
            message = err.message;
            errorType = 'StandardError';
        }
    }
    // Log the error using our custom logger
    const logMessage = `Error Type: ${errorType} | Status: ${statusCode} | Message: ${message} | Details: ${details ? JSON.stringify(details) : 'None'} | Stack: ${errorStack || 'No Stack Trace'}`;
    // Log error using custom logger
    (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, statusCode >= 500 ? constants_1.LOG_LEVELS.ERROR : constants_1.LOG_LEVELS.WARN, constants_1.BACKEND_PACKAGES.HANDLER, logMessage);
    // Send uniform response
    res.status(statusCode).json({
        status: 'error',
        statusCode,
        message,
        ...(details ? { details } : {}),
        ...(process.env.NODE_ENV === 'development' ? { stack: errorStack } : {}),
    });
}
