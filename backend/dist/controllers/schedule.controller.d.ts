import { Request, Response, NextFunction } from 'express';
export declare class ScheduleController {
    /**
     * GET /schedule
     * Fetches depots, vehicles, runs the 0/1 knapsack scheduling, and returns the best schedule.
     */
    getSchedule(req: Request, res: Response, next: NextFunction): Promise<void>;
}
export declare const scheduleController: ScheduleController;
