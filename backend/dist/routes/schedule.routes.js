"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const schedule_controller_1 = require("../controllers/schedule.controller");
const router = (0, express_1.Router)();
// Define route for maintenance schedule
router.get('/schedule', schedule_controller_1.scheduleController.getSchedule.bind(schedule_controller_1.scheduleController));
exports.default = router;
