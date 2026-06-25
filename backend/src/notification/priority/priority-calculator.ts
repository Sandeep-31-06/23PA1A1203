import { Notification, PriorityNotification, NotificationType } from '../types';

export const TYPE_WEIGHTS: Record<NotificationType, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

const BASELINE_TIMESTAMP = Date.parse('2026-01-01T00:00:00.000Z');

export function calculateRecencyScore(timestampStr: string): number {
  const timeMs = Date.parse(timestampStr);
  if (isNaN(timeMs)) {
    return 0;
  }
  const hoursSinceBaseline = Math.floor((timeMs - BASELINE_TIMESTAMP) / (1000 * 60 * 60));
  return Math.max(0, hoursSinceBaseline);
}

export function calculateNotificationPriority(notification: Notification): PriorityNotification {
  const type = notification.type;
  const weight = TYPE_WEIGHTS[type] || 0;
  
  const recencyScore = calculateRecencyScore(notification.timestamp);
  const priorityScore = weight * 1000 + recencyScore;
  
  const reason = `Type: ${type} (Weight: ${weight} * 1000 = ${weight * 1000}) + Recency: ${recencyScore} hours since baseline`;

  return {
    ...notification,
    priorityScore,
    reason,
  };
}
