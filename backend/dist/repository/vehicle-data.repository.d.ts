import { Depot, Vehicle } from '../types';
export interface IVehicleDataRepository {
    getDepots(): Promise<Depot[]>;
    getVehicles(): Promise<Vehicle[]>;
}
export declare class ApiVehicleDataRepository implements IVehicleDataRepository {
    /**
     * Fetches the list of depots from the external protected API.
     * Maps RawDepot (PascalCase) to Depot (camelCase).
     */
    getDepots(): Promise<Depot[]>;
    /**
     * Fetches the list of vehicles (tasks) from the external protected API.
     * Maps RawVehicle (PascalCase) to Vehicle (camelCase).
     */
    getVehicles(): Promise<Vehicle[]>;
}
export declare const vehicleDataRepository: ApiVehicleDataRepository;
