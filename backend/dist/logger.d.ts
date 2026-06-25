import { STACK_TYPES, LOG_LEVELS, BACKEND_PACKAGES } from './config/constants';
export type LogStack = (typeof STACK_TYPES)[keyof typeof STACK_TYPES];
export type LogLevel = (typeof LOG_LEVELS)[keyof typeof LOG_LEVELS];
export type LogPackage = (typeof BACKEND_PACKAGES)[keyof typeof BACKEND_PACKAGES];
/**
 * Custom Log function that outputs locally and triggers an async API call to POST /logs
 *
 * @param stack 'backend' | 'frontend'
 * @param level 'debug' | 'info' | 'warn' | 'error' | 'fatal'
 * @param pkg The architectural package originating the log
 * @param message The message string
 */
export declare function Log(stack: LogStack, level: LogLevel, pkg: LogPackage, message: string): void;
