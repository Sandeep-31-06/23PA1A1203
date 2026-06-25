import { Request, Response, NextFunction } from 'express';
export declare class NotificationController {
    getPriorityNotifications(req: Request, res: Response, next: NextFunction): Promise<void>;
}
export declare const notificationController: NotificationController;
export default notificationController;
