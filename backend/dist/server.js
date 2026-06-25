"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const env_config_1 = require("./config/env.config");
const auth_service_1 = require("./auth/auth.service");
const logger_1 = require("./logger");
const constants_1 = require("./config/constants");
// Start the server
const server = app_1.default.listen(env_config_1.env.PORT, async () => {
    (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.CONFIG, `Server is starting in ${env_config_1.env.NODE_ENV} mode...`);
    try {
        // Proactively initialize authService to authenticate right at start-up
        (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.AUTH, 'Initiating connection to evaluation auth endpoint...');
        // We attempt to fetch the token to verify auth credentials on start
        // If it fails, we log it and keep running (the client will retry on request)
        await auth_service_1.authService
            .getAccessToken()
            .then(() => {
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.AUTH, 'Initial authentication succeeded. Bearer Token acquired.');
        })
            .catch((err) => {
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.WARN, constants_1.BACKEND_PACKAGES.AUTH, `Initial authentication failed: ${err.message}. Will retry dynamically upon request.`);
        });
        (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.CONFIG, `Server successfully listening on port ${env_config_1.env.PORT} (http://localhost:${env_config_1.env.PORT})`);
    }
    catch (error) {
        const err = error;
        (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.FATAL, constants_1.BACKEND_PACKAGES.CONFIG, `Unexpected start-up error: ${err.message}`);
    }
});
// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.FATAL, constants_1.BACKEND_PACKAGES.HANDLER, `Uncaught Exception: ${err.message}. Stack: ${err.stack}`);
    // Gracefully close server and exit
    server.close(() => {
        process.exit(1);
    });
});
// Handle unhandled rejections
process.on('unhandledRejection', (reason) => {
    (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.FATAL, constants_1.BACKEND_PACKAGES.HANDLER, `Unhandled Promise Rejection: ${reason instanceof Error ? reason.message : String(reason)}. Stack: ${reason instanceof Error ? reason.stack : 'None'}`);
    // Gracefully close server and exit
    server.close(() => {
        process.exit(1);
    });
});
