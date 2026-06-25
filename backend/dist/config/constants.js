"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BACKEND_PACKAGES = exports.LOG_LEVELS = exports.STACK_TYPES = exports.AXIOS_TIMEOUT = exports.API_ENDPOINTS = void 0;
exports.API_ENDPOINTS = {
    AUTH: '/auth',
    DEPOTS: '/depots',
    VEHICLES: '/vehicles',
    LOGS: '/logs',
};
exports.AXIOS_TIMEOUT = 10000; // 10 seconds
exports.STACK_TYPES = {
    BACKEND: 'backend',
    FRONTEND: 'frontend',
};
exports.LOG_LEVELS = {
    DEBUG: 'debug',
    INFO: 'info',
    WARN: 'warn',
    ERROR: 'error',
    FATAL: 'fatal',
};
exports.BACKEND_PACKAGES = {
    CONTROLLER: 'controller',
    ROUTE: 'route',
    SERVICE: 'service',
    REPOSITORY: 'repository',
    HANDLER: 'handler',
    DB: 'db',
    MIDDLEWARE: 'middleware',
    CONFIG: 'config',
    AUTH: 'auth',
    UTILS: 'utils',
};
