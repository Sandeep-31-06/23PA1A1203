"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Log = Log;
const winston_1 = __importDefault(require("winston"));
const path_1 = __importDefault(require("path"));
const axios_config_1 = require("./config/axios.config");
const constants_1 = require("./config/constants");
// Configure a local fallback Winston logger that writes to files
// This adheres to "never use console.log" and provides local persistence
const logDir = path_1.default.join(__dirname, '../logs');
const winstonLogger = winston_1.default.createLogger({
    level: 'info',
    format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json()),
    transports: [
        new winston_1.default.transports.File({ filename: path_1.default.join(logDir, 'error.log'), level: 'error' }),
        new winston_1.default.transports.File({ filename: path_1.default.join(logDir, 'combined.log') }),
    ],
});
/**
 * Validates the parameters for the Log function
 */
function validateLogParams(stack, level, pkg) {
    const allowedStacks = Object.values(constants_1.STACK_TYPES);
    const allowedLevels = Object.values(constants_1.LOG_LEVELS);
    const allowedPackages = Object.values(constants_1.BACKEND_PACKAGES);
    if (!allowedStacks.includes(stack)) {
        return {
            isValid: false,
            error: `Invalid stack: "${stack}". Allowed: ${allowedStacks.join(', ')}`,
        };
    }
    if (!allowedLevels.includes(level)) {
        return {
            isValid: false,
            error: `Invalid level: "${level}". Allowed: ${allowedLevels.join(', ')}`,
        };
    }
    if (stack === constants_1.STACK_TYPES.BACKEND && !allowedPackages.includes(pkg)) {
        return {
            isValid: false,
            error: `Invalid backend package: "${pkg}". Allowed: ${allowedPackages.join(', ')}`,
        };
    }
    return { isValid: true };
}
/**
 * Custom Log function that outputs locally and triggers an async API call to POST /logs
 *
 * @param stack 'backend' | 'frontend'
 * @param level 'debug' | 'info' | 'warn' | 'error' | 'fatal'
 * @param pkg The architectural package originating the log
 * @param message The message string
 */
function Log(stack, level, pkg, message) {
    // 1. Validate inputs
    const validation = validateLogParams(stack, level, pkg);
    let sanitizedMsg = message;
    if (!validation.isValid) {
        winstonLogger.warn(`Log Validation Warning: ${validation.error}`);
        sanitizedMsg = `[Validation Failed: ${validation.error}] ${message}`;
    }
    // 2. Log locally using Winston (fallback/audit log)
    const meta = { stack, package: pkg, timestamp: new Date().toISOString() };
    if (level === constants_1.LOG_LEVELS.FATAL || level === constants_1.LOG_LEVELS.ERROR) {
        winstonLogger.error(sanitizedMsg, meta);
    }
    else if (level === constants_1.LOG_LEVELS.WARN) {
        winstonLogger.warn(sanitizedMsg, meta);
    }
    else {
        winstonLogger.info(sanitizedMsg, meta);
    }
    // 3. Asynchronously post to POST /logs
    axios_config_1.protectedClient
        .post(constants_1.API_ENDPOINTS.LOGS, {
        stack,
        level,
        package: pkg,
        message: sanitizedMsg,
        timestamp: meta.timestamp,
    })
        .catch((error) => {
        // Gracefully handle log delivery failures locally.
        // Crucial: DO NOT call Log() here to avoid recursive infinite loops.
        winstonLogger.error(`HTTP Logging failed for message: "${sanitizedMsg}". Error: ${error.message}`, {
            stack: constants_1.STACK_TYPES.BACKEND,
            package: constants_1.BACKEND_PACKAGES.UTILS,
        });
    });
}
