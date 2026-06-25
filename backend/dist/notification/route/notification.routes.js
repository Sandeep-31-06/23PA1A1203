"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const notification_controller_1 = require("../controller/notification.controller");
const router = (0, express_1.Router)();
router.get('/priority-notifications', notification_controller_1.notificationController.getPriorityNotifications.bind(notification_controller_1.notificationController));
exports.default = router;
