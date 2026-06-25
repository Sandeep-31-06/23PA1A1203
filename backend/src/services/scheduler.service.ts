import {
  IVehicleDataRepository,
  vehicleDataRepository,
} from '../repository/vehicle-data.repository';
import { solveKnapsack, KnapsackItem } from '../utils/knapsack';
import { Vehicle, ScheduleResponse, DepotScheduleResult } from '../types';
import { Log } from '../logger';
import { STACK_TYPES, LOG_LEVELS, BACKEND_PACKAGES } from '../config/constants';

export class SchedulerService {
  private repository: IVehicleDataRepository;

  constructor(repository: IVehicleDataRepository = vehicleDataRepository) {
    this.repository = repository;
  }

  /**
   * Evaluates all depots, runs the Knapsack algorithm for each,
   * and returns the best overall schedule.
   */
  public async getBestMaintenanceSchedule(): Promise<ScheduleResponse> {
    Log(
      STACK_TYPES.BACKEND,
      LOG_LEVELS.INFO,
      BACKEND_PACKAGES.SERVICE,
      'Executing getBestMaintenanceSchedule workflow...',
    );

    // 1. Fetch depots and vehicles concurrently (efficient)
    const [depots, vehicles] = await Promise.all([
      this.repository.getDepots(),
      this.repository.getVehicles(),
    ]);

    if (depots.length === 0) {
      Log(
        STACK_TYPES.BACKEND,
        LOG_LEVELS.WARN,
        BACKEND_PACKAGES.SERVICE,
        'No depots available to schedule.',
      );
      throw new Error('No depots available for scheduling.');
    }

    if (vehicles.length === 0) {
      Log(
        STACK_TYPES.BACKEND,
        LOG_LEVELS.WARN,
        BACKEND_PACKAGES.SERVICE,
        'No vehicles available to schedule.',
      );
      throw new Error('No vehicles available for scheduling.');
    }

    // 2. Prepare knapsack items from vehicle tasks
    const knapsackItems: KnapsackItem<Vehicle>[] = vehicles.map((v) => ({
      id: v.taskId,
      weight: v.duration, // Mapped weight from Duration
      value: v.impact, // Mapped value from Impact
      original: v,
    }));

    const results: DepotScheduleResult[] = [];

    // 3. Solve 0/1 knapsack for each depot
    for (const depot of depots) {
      Log(
        STACK_TYPES.BACKEND,
        LOG_LEVELS.DEBUG,
        BACKEND_PACKAGES.SERVICE,
        `Solving knapsack for Depot ID: ${depot.id} (Capacity: ${depot.mechanicHours} hours)`,
      );

      const knapsackResult = solveKnapsack<Vehicle>(knapsackItems, depot.mechanicHours);

      results.push({
        depotId: depot.id,
        selectedVehicles: knapsackResult.selectedItems,
        totalHours: knapsackResult.totalWeight,
        totalImpact: knapsackResult.maxValue,
      });
    }

    // 4. Find the best schedule
    // The "best" schedule is defined as the one with the maximum total impact.
    // In case of a tie:
    //   - Prefer the depot with fewer total hours used (more efficient).
    //   - If still tied, prefer the lower depot ID.
    let bestSchedule = results[0];

    for (let i = 1; i < results.length; i++) {
      const current = results[i];
      if (current.totalImpact > bestSchedule.totalImpact) {
        bestSchedule = current;
      } else if (current.totalImpact === bestSchedule.totalImpact) {
        if (current.totalHours < bestSchedule.totalHours) {
          bestSchedule = current;
        } else if (current.totalHours === bestSchedule.totalHours) {
          if (current.depotId < bestSchedule.depotId) {
            bestSchedule = current;
          }
        }
      }
    }

    Log(
      STACK_TYPES.BACKEND,
      LOG_LEVELS.INFO,
      BACKEND_PACKAGES.SERVICE,
      `Selected best schedule: Depot ID ${bestSchedule.depotId} with impact ${bestSchedule.totalImpact}`,
    );

    // 5. Format response to match spec
    const response: ScheduleResponse = {
      depotID: bestSchedule.depotId,
      selectedVehicles: bestSchedule.selectedVehicles.map((v) => v.taskId),
      totalHours: bestSchedule.totalHours,
      totalImpact: bestSchedule.totalImpact,
    };

    return response;
  }
}

export const schedulerService = new SchedulerService();
