"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scheduleController = exports.ScheduleController = void 0;
const scheduler_service_1 = require("../services/scheduler.service");
const logger_1 = require("../logger");
const constants_1 = require("../config/constants");
class ScheduleController {
    /**
     * GET /schedule
     * Fetches depots, vehicles, runs the 0/1 knapsack scheduling, and returns the best schedule.
     */
    async getSchedule(req, res, next) {
        (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.CONTROLLER, 'Received request for GET /schedule');
        try {
            const bestSchedule = await scheduler_service_1.schedulerService.getBestMaintenanceSchedule();
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.CONTROLLER, `GET /schedule successful. Depot selected: ${bestSchedule.depotID}`);
            res.status(200).json(bestSchedule);
        }
        catch (error) {
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.ERROR, constants_1.BACKEND_PACKAGES.CONTROLLER, `GET /schedule failed: ${error.message}`);
            // Delegate to global error handler
            next(error);
        }
    }
}
exports.ScheduleController = ScheduleController;
exports.scheduleController = new ScheduleController();
