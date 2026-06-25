import { Request, Response, NextFunction } from 'express';
import { notificationService } from '../service/notification.service';
import { AppError } from '../../middleware/error.middleware';
import { Log } from '../../logger';
import { STACK_TYPES, LOG_LEVELS, BACKEND_PACKAGES } from '../../config/constants';

export class NotificationController {
  public async getPriorityNotifications(req: Request, res: Response, next: NextFunction): Promise<void> {
    Log(
      STACK_TYPES.BACKEND,
      LOG_LEVELS.INFO,
      BACKEND_PACKAGES.CONTROLLER,
      'Received request for GET /api/priority-notifications',
    );

    try {
      let limit = 10;

      if (req.query.limit !== undefined) {
        const parsedLimit = parseInt(req.query.limit as string, 10);
        
        if (isNaN(parsedLimit) || parsedLimit <= 0) {
          Log(
            STACK_TYPES.BACKEND,
            LOG_LEVELS.WARN,
            BACKEND_PACKAGES.CONTROLLER,
            `Validation failed: limit "${req.query.limit}" is invalid.`,
          );
          throw new AppError('Validation Error: "limit" query parameter must be a positive integer.', 400);
        }
        
        limit = parsedLimit;
      }

      const priorityNotifications = await notificationService.getPriorityNotifications(limit);

      Log(
        STACK_TYPES.BACKEND,
        LOG_LEVELS.INFO,
        BACKEND_PACKAGES.CONTROLLER,
        `GET /api/priority-notifications successful. Returning ${priorityNotifications.length} items.`,
      );

      res.status(200).json({
        count: priorityNotifications.length,
        notifications: priorityNotifications,
      });
    } catch (error) {
      Log(
        STACK_TYPES.BACKEND,
        LOG_LEVELS.ERROR,
        BACKEND_PACKAGES.CONTROLLER,
        `GET /api/priority-notifications failed: ${(error as Error).message}`,
      );
      next(error);
    }
  }
}

export const notificationController = new NotificationController();
export default notificationController;
