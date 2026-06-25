"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.protectedClient = exports.publicClient = void 0;
exports.registerTokenSupplier = registerTokenSupplier;
const axios_1 = __importDefault(require("axios"));
const env_config_1 = require("./env.config");
const constants_1 = require("./constants");
// Public client for authentication
exports.publicClient = axios_1.default.create({
    baseURL: env_config_1.env.API_BASE_URL,
    timeout: constants_1.AXIOS_TIMEOUT,
    headers: {
        'Content-Type': 'application/json',
    },
});
// Protected client for depots, vehicles, and logs
exports.protectedClient = axios_1.default.create({
    baseURL: env_config_1.env.API_BASE_URL,
    timeout: constants_1.AXIOS_TIMEOUT,
    headers: {
        'Content-Type': 'application/json',
    },
});
// A placeholder for the token supplier function to avoid circular dependencies
let tokenSupplier = null;
function registerTokenSupplier(supplier) {
    tokenSupplier = supplier;
}
// Add a request interceptor to the protected client to automatically attach the token
exports.protectedClient.interceptors.request.use(async (config) => {
    if (tokenSupplier) {
        const token = await tokenSupplier();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});
