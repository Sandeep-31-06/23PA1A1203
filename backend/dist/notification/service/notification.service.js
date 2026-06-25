"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const axios_config_1 = require("../../config/axios.config");
const logger_1 = require("../../logger");
const constants_1 = require("../../config/constants");
const min_heap_1 = require("../utils/min-heap");
const priority_calculator_1 = require("../priority/priority-calculator");
const FALLBACK_NOTIFICATIONS = [
    { ID: 'n1', Type: 'Placement', Message: 'Google off-campus recruitment drive is open for batch 2026.', Timestamp: '2026-06-25T10:00:00.000Z' },
    { ID: 'n2', Type: 'Result', Message: 'Semester 4 final examinations results are declared.', Timestamp: '2026-06-24T08:00:00.000Z' },
    { ID: 'n3', Type: 'Event', Message: 'Annual Hackathon registrations close in 3 hours.', Timestamp: '2026-06-25T14:00:00.000Z' },
    { ID: 'n4', Type: 'Placement', Message: 'Microsoft campus placement interview list released.', Timestamp: '2026-06-25T12:00:00.000Z' },
    { ID: 'n5', Type: 'Result', Message: 'Revaluation results are published on the portal.', Timestamp: '2026-06-22T09:00:00.000Z' },
    { ID: 'n6', Type: 'Event', Message: 'Seminar on Quantum Computing in Seminar Hall 1.', Timestamp: '2026-06-25T09:00:00.000Z' },
    { ID: 'n7', Type: 'Placement', Message: 'Amazon internship registration link is live.', Timestamp: '2026-06-20T18:00:00.000Z' },
    { ID: 'n8', Type: 'Result', Message: 'Midterm 2 marks for Data Structures are out.', Timestamp: '2026-06-25T11:00:00.000Z' },
    { ID: 'n9', Type: 'Event', Message: 'Workshop on Cloud Native Architectures.', Timestamp: '2026-06-24T15:00:00.000Z' },
    { ID: 'n10', Type: 'Placement', Message: 'Netflix recruiting for Frontend Intern roles.', Timestamp: '2026-06-25T01:00:00.000Z' },
    { ID: 'n11', Type: 'Event', Message: 'Club orientations and freshman interactive session.', Timestamp: '2026-06-25T13:30:00.000Z' },
];
class NotificationService {
    async getPriorityNotifications(limit) {
        (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.SERVICE, `Starting priority notifications retrieval. Limit set to: ${limit}`);
        const startTime = Date.now();
        let rawNotifications = [];
        try {
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.SERVICE, 'Calling external protected API GET /notifications...');
            const response = await axios_config_1.protectedClient.get('/notifications');
            rawNotifications = response.data || [];
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.SERVICE, `Successfully fetched ${rawNotifications.length} notifications from API.`);
        }
        catch (error) {
            const err = error;
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.WARN, constants_1.BACKEND_PACKAGES.SERVICE, `Failed to fetch notifications from external API: ${err.message}. Falling back to local mock data.`);
            rawNotifications = FALLBACK_NOTIFICATIONS;
        }
        const notifications = rawNotifications.map((raw) => ({
            id: raw.ID,
            type: raw.Type,
            message: raw.Message,
            timestamp: raw.Timestamp,
        }));
        const heap = new min_heap_1.MinHeap((a, b) => a.priorityScore - b.priorityScore);
        (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.SERVICE, `Processing priority score calculation and Heap insertions for ${notifications.length} items...`);
        for (const notif of notifications) {
            const prioritized = (0, priority_calculator_1.calculateNotificationPriority)(notif);
            if (heap.size() < limit) {
                heap.insert(prioritized);
            }
            else {
                const root = heap.peek();
                if (root && prioritized.priorityScore > root.priorityScore) {
                    heap.extractMin();
                    heap.insert(prioritized);
                }
            }
        }
        const topNotifications = heap.toSortedArray().reverse();
        const duration = Date.now() - startTime;
        (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.SERVICE, `Priority notification process complete. Retrieved Top ${topNotifications.length} in ${duration}ms.`);
        return topNotifications;
    }
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
exports.default = exports.notificationService;
