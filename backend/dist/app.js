"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const logging_middleware_1 = require("./middleware/logging.middleware");
const error_middleware_1 = require("./middleware/error.middleware");
const schedule_routes_1 = __importDefault(require("./routes/schedule.routes"));
const notification_routes_1 = __importDefault(require("./notification/route/notification.routes"));
const app = (0, express_1.default)();
// Enable CORS
app.use((0, cors_1.default)());
// Parse incoming request JSON bodies
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Attach custom request/response logging middleware
app.use(logging_middleware_1.loggingMiddleware);
// Mount application API routes
app.use('/api', schedule_routes_1.default);
app.use('/api', notification_routes_1.default);
// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});
// Catch-all route for 404 Not Found errors
app.use('*', (req, res, next) => {
    next(new error_middleware_1.AppError(`Cannot find route ${req.method} ${req.originalUrl} on this server.`, 404));
});
// Register the global error handler middleware
app.use(error_middleware_1.errorHandler);
exports.default = app;
