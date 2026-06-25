export const API_ENDPOINTS = {
  AUTH: '/auth',
  DEPOTS: '/depots',
  VEHICLES: '/vehicles',
  LOGS: '/logs',
} as const;

export const AXIOS_TIMEOUT = 10000; // 10 seconds

export const STACK_TYPES = {
  BACKEND: 'backend',
  FRONTEND: 'frontend',
} as const;

export const LOG_LEVELS = {
  DEBUG: 'debug',
  INFO: 'info',
  WARN: 'warn',
  ERROR: 'error',
  FATAL: 'fatal',
} as const;

export const BACKEND_PACKAGES = {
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
} as const;
