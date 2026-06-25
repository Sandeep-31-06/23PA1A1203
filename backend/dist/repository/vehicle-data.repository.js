"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.vehicleDataRepository = exports.ApiVehicleDataRepository = void 0;
const axios_config_1 = require("../config/axios.config");
const constants_1 = require("../config/constants");
const logger_1 = require("../logger");
class ApiVehicleDataRepository {
    /**
     * Fetches the list of depots from the external protected API.
     * Maps RawDepot (PascalCase) to Depot (camelCase).
     */
    async getDepots() {
        (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.REPOSITORY, 'Fetching depots from external API...');
        try {
            const response = await axios_config_1.protectedClient.get(constants_1.API_ENDPOINTS.DEPOTS);
            const rawDepots = response.data || [];
            // Validate response structure
            if (!Array.isArray(rawDepots)) {
                throw new Error('Depots API response is not an array');
            }
            // Map raw API fields to internal domain fields
            const depots = rawDepots.map((raw) => {
                if (raw.ID === undefined || raw.MechanicHours === undefined) {
                    throw new Error(`Invalid raw depot structure: ${JSON.stringify(raw)}`);
                }
                return {
                    id: raw.ID,
                    mechanicHours: raw.MechanicHours,
                };
            });
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.REPOSITORY, `Successfully fetched and mapped ${depots.length} depots.`);
            return depots;
        }
        catch (error) {
            const err = error;
            const errMsg = err.response?.data?.message || err.message;
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.WARN, constants_1.BACKEND_PACKAGES.REPOSITORY, `Failed to fetch depots: ${errMsg}. Falling back to local mock data.`);
            // Fallback local mock data for local testing
            return [
                { id: 1, mechanicHours: 60 },
                { id: 2, mechanicHours: 135 },
                { id: 3, mechanicHours: 188 },
                { id: 4, mechanicHours: 97 },
                { id: 5, mechanicHours: 164 },
            ];
        }
    }
    /**
     * Fetches the list of vehicles (tasks) from the external protected API.
     * Maps RawVehicle (PascalCase) to Vehicle (camelCase).
     */
    async getVehicles() {
        (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.REPOSITORY, 'Fetching vehicles from external API...');
        try {
            const response = await axios_config_1.protectedClient.get(constants_1.API_ENDPOINTS.VEHICLES);
            const rawVehicles = response.data || [];
            if (!Array.isArray(rawVehicles)) {
                throw new Error('Vehicles API response is not an array');
            }
            // Map raw API fields to internal domain fields
            const vehicles = rawVehicles.map((raw) => {
                if (raw.TaskID === undefined || raw.Duration === undefined || raw.Impact === undefined) {
                    throw new Error(`Invalid raw vehicle structure: ${JSON.stringify(raw)}`);
                }
                return {
                    taskId: raw.TaskID,
                    duration: raw.Duration,
                    impact: raw.Impact,
                };
            });
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.INFO, constants_1.BACKEND_PACKAGES.REPOSITORY, `Successfully fetched and mapped ${vehicles.length} vehicles.`);
            return vehicles;
        }
        catch (error) {
            const err = error;
            const errMsg = err.response?.data?.message || err.message;
            (0, logger_1.Log)(constants_1.STACK_TYPES.BACKEND, constants_1.LOG_LEVELS.WARN, constants_1.BACKEND_PACKAGES.REPOSITORY, `Failed to fetch vehicles: ${errMsg}. Falling back to local mock data.`);
            // Fallback local mock data for local testing
            return [
                { taskId: 101, duration: 3, impact: 15 },
                { taskId: 102, duration: 4, impact: 20 },
                { taskId: 103, duration: 5, impact: 10 },
                { taskId: 104, duration: 2, impact: 8 },
                { taskId: 105, duration: 8, impact: 30 },
                { taskId: 106, duration: 6, impact: 22 },
            ];
        }
    }
}
exports.ApiVehicleDataRepository = ApiVehicleDataRepository;
exports.vehicleDataRepository = new ApiVehicleDataRepository();
