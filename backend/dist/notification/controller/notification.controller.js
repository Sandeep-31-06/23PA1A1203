"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationController = exports.NotificationController = void 0;
const notification_service_1 = require("../service/notification.service");
const error_middleware_1 = require("../../middleware/error.middleware");
const logger_1 = require("../../logger");
const constants_1 = require("../../config/constants");
class NotificationController {
    async getPriorityNotifications(req, res, next) {
        (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.CONTROLLER, 'Received request for GET /api/priority-notifications');
        try {
            let limit = 10;
            if (req.query.limit !== undefined) {
                const parsedLimit = parseInt(req.query.limit, 10);
                if (isNaN(parsedLimit) || parsedLimit <= 0) {
                    (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.WARN, constants_1.BACKEND_PACKAGES.CONTROLLER, `Validation failed: limit "${req.query.limit}" is invalid.`);
                    throw new error_middleware_1.AppError('Validation Error: "limit" query parameter must be a positive integer.', 400);
                }
                limit = parsedLimit;
            }
            const priorityNotifications = await notification_service_1.notificationService.getPriorityNotifications(limit);
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.CONTROLLER, `GET /api/priority-notifications successful. Returning ${priorityNotifications.length} items.`);
            res.status(200).json({
                count: priorityNotifications.length,
                notifications: priorityNotifications,
            });
        }
        catch (error) {
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.ERROR, constants_1.BACKEND_PACKAGES.CONTROLLER, `GET /api/priority-notifications failed: ${error.message}`);
            next(error);
        }
    }
}
exports.NotificationController = NotificationController;
exports.notificationController = new NotificationController();
exports.default = exports.notificationController;
