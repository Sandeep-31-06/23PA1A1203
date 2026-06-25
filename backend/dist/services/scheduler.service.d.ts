import { IVehicleDataRepository } from '../repository/vehicle-data.repository';
import { ScheduleResponse } from '../types';
export declare class SchedulerService {
    private repository;
    constructor(repository?: IVehicleDataRepository);
    /**
     * Evaluates all depots, runs the Knapsack algorithm for each,
     * and returns the best overall schedule.
     */
    getBestMaintenanceSchedule(): Promise<ScheduleResponse>;
}
export declare const schedulerService: SchedulerService;
