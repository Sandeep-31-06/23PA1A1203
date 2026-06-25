import winston from 'winston';
import path from 'path';
import { protectedClient } from './config/axios.config';
import { API_ENDPOINTS, STACK_TYPES, LOG_LEVELS, BACKEND_PACKAGES } from './config/constants';

// Configure a local fallback Winston logger that writes to files
// This adheres to "never use console.log" and provides local persistence
const logDir = path.join(__dirname, '../logs');

const winstonLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [
    new winston.transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' }),
    new winston.transports.File({ filename: path.join(logDir, 'combined.log') }),
  ],
});

export type LogStack = (typeof STACK_TYPES)[keyof typeof STACK_TYPES];
export type LogLevel = (typeof LOG_LEVELS)[keyof typeof LOG_LEVELS];
export type LogPackage = (typeof BACKEND_PACKAGES)[keyof typeof BACKEND_PACKAGES];

/**
 * Validates the parameters for the Log function
 */
function validateLogParams(
  stack: string,
  level: string,
  pkg: string,
): { isValid: boolean; error?: string } {
  const allowedStacks = Object.values(STACK_TYPES);
  const allowedLevels = Object.values(LOG_LEVELS);
  const allowedPackages = Object.values(BACKEND_PACKAGES);

  if (!allowedStacks.includes(stack as LogStack)) {
    return {
      isValid: false,
      error: `Invalid stack: "${stack}". Allowed: ${allowedStacks.join(', ')}`,
    };
  }
  if (!allowedLevels.includes(level as LogLevel)) {
    return {
      isValid: false,
      error: `Invalid level: "${level}". Allowed: ${allowedLevels.join(', ')}`,
    };
  }
  if (stack === STACK_TYPES.BACKEND && !allowedPackages.includes(pkg as LogPackage)) {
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
export function Log(stack: LogStack, level: LogLevel, pkg: LogPackage, message: string): void {
  // 1. Validate inputs
  const validation = validateLogParams(stack, level, pkg);
  let sanitizedMsg = message;

  if (!validation.isValid) {
    winstonLogger.warn(`Log Validation Warning: ${validation.error}`);
    sanitizedMsg = `[Validation Failed: ${validation.error}] ${message}`;
  }

  // 2. Log locally using Winston (fallback/audit log)
  const meta = { stack, package: pkg, timestamp: new Date().toISOString() };
  if (level === LOG_LEVELS.FATAL || level === LOG_LEVELS.ERROR) {
    winstonLogger.error(sanitizedMsg, meta);
  } else if (level === LOG_LEVELS.WARN) {
    winstonLogger.warn(sanitizedMsg, meta);
  } else {
    winstonLogger.info(sanitizedMsg, meta);
  }

  // 3. Asynchronously post to POST /logs
  protectedClient
    .post(API_ENDPOINTS.LOGS, {
      stack,
      level,
      package: pkg,
      message: sanitizedMsg,
      timestamp: meta.timestamp,
    })
    .catch((error) => {
      // Gracefully handle log delivery failures locally.
      // Crucial: DO NOT call Log() here to avoid recursive infinite loops.
      winstonLogger.error(
        `HTTP Logging failed for message: "${sanitizedMsg}". Error: ${error.message}`,
        {
          stack: STACK_TYPES.BACKEND,
          package: BACKEND_PACKAGES.UTILS,
        },
      );
    });
}
