export type NotificationType = 'Placement' | 'Result' | 'Event';
export interface RawNotification {
    ID: string;
    Type: string;
    Message: string;
    Timestamp: string;
}
export interface Notification {
    id: string;
    type: NotificationType;
    message: string;
    timestamp: string;
}
export interface PriorityNotification extends Notification {
    priorityScore: number;
    reason: string;
}
export interface PriorityNotificationResponse {
    count: number;
    notifications: PriorityNotification[];
}
