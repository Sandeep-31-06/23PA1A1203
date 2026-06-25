import { Notification, PriorityNotification, NotificationType } from '../types';
export declare const TYPE_WEIGHTS: Record<NotificationType, number>;
export declare function calculateRecencyScore(timestampStr: string): number;
export declare function calculateNotificationPriority(notification: Notification): PriorityNotification;
