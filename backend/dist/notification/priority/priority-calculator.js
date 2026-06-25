"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TYPE_WEIGHTS = void 0;
exports.calculateRecencyScore = calculateRecencyScore;
exports.calculateNotificationPriority = calculateNotificationPriority;
exports.TYPE_WEIGHTS = {
    Placement: 3,
    Result: 2,
    Event: 1,
};
const BASELINE_TIMESTAMP = Date.parse('2026-01-01T00:00:00.000Z');
function calculateRecencyScore(timestampStr) {
    const timeMs = Date.parse(timestampStr);
    if (isNaN(timeMs)) {
        return 0;
    }
    const hoursSinceBaseline = Math.floor((timeMs - BASELINE_TIMESTAMP) / (1000 * 60 * 60));
    return Math.max(0, hoursSinceBaseline);
}
function calculateNotificationPriority(notification) {
    const type = notification.type;
    const weight = exports.TYPE_WEIGHTS[type] || 0;
    const recencyScore = calculateRecencyScore(notification.timestamp);
    const priorityScore = weight * 1000 + recencyScore;
    const reason = `Type: ${type} (Weight: ${weight} * 1000 = ${weight * 1000}) + Recency: ${recencyScore} hours since baseline`;
    return {
        ...notification,
        priorityScore,
        reason,
    };
}
