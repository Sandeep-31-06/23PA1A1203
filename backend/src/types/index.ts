// Raw API payload interfaces
export interface RawDepot {
  ID: number;
  MechanicHours: number;
}

export interface RawVehicle {
  TaskID: number;
  Duration: number;
  Impact: number;
}

// Domain model interfaces (CamelCase for internal clean architecture)
export interface Depot {
  id: number;
  mechanicHours: number;
}

export interface Vehicle {
  taskId: number;
  duration: number;
  impact: number;
}

// Service & controller response interfaces
export interface ScheduleResponse {
  depotID: number;
  selectedVehicles: number[];
  totalHours: number;
  totalImpact: number;
}

export interface DepotScheduleResult {
  depotId: number;
  selectedVehicles: Vehicle[];
  totalHours: number;
  totalImpact: number;
}
