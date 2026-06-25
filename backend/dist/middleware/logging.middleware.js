"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loggingMiddleware = loggingMiddleware;
const logger_1 = require("../logger");
const constants_1 = require("../config/constants");
function loggingMiddleware(req, res, next) {
    const startTime = Date.now();
    const { method, originalUrl } = req;
    // Log incoming request
    (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.MIDDLEWARE, `Incoming request: ${method} ${originalUrl}`);
    // Hook into response finish event
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        const { statusCode } = res;
        // Choose log level based on response code
        let level = constants_1.LOG_LEVELS.INFO;
        if (statusCode >= 500) {
            level = constants_1.LOG_LEVELS.ERROR;
        }
        else if (statusCode >= 400) {
            level = constants_1.LOG_LEVELS.WARN;
        }
        (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, level, constants_1.BACKEND_PACKAGES.MIDDLEWARE, `Request processed: ${method} ${originalUrl} - ${statusCode} (${duration}ms)`);
    });
    next();
}
