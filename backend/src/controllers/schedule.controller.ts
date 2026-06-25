import { Request, Response, NextFunction } from 'express';
import { schedulerService } from '../services/scheduler.service';
import { Log } from '../logger';
import { STACK_TYPES, LOG_LEVELS, BACKEND_PACKAGES } from '../config/constants';

export class ScheduleController {
  /**
   * GET /schedule
   * Fetches depots, vehicles, runs the 0/1 knapsack scheduling, and returns the best schedule.
   */
  public async getSchedule(req: Request, res: Response, next: NextFunction): Promise<void> {
    Log(
      STACK_TYPES.BACKEND,
      LOG_LEVELS.INFO,
      BACKEND_PACKAGES.CONTROLLER,
      'Received request for GET /schedule',
    );

    try {
      const bestSchedule = await schedulerService.getBestMaintenanceSchedule();

      Log(
        STACK_TYPES.BACKEND,
        LOG_LEVELS.INFO,
        BACKEND_PACKAGES.CONTROLLER,
        `GET /schedule successful. Depot selected: ${bestSchedule.depotID}`,
      );

      res.status(200).json(bestSchedule);
    } catch (error) {
      Log(
        STACK_TYPES.BACKEND,
        LOG_LEVELS.ERROR,
        BACKEND_PACKAGES.CONTROLLER,
        `GET /schedule failed: ${(error as Error).message}`,
      );
      // Delegate to global error handler
      next(error);
    }
  }
}

export const scheduleController = new ScheduleController();
