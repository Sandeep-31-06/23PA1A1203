import { PriorityNotification } from '../types';
export declare class NotificationService {
    getPriorityNotifications(limit: number): Promise<PriorityNotification[]>;
}
export declare const notificationService: NotificationService;
export default notificationService;
