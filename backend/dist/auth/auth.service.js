"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.AuthService = void 0;
const axios_config_1 = require("../config/axios.config");
const env_config_1 = require("../config/env.config");
const constants_1 = require("../config/constants");
class AuthService {
    static instance;
    token = null;
    tokenExpiryTime = 0; // Epoch timestamp in ms
    refreshPromise = null;
    constructor() {
        // Register the token supplier with Axios config
        (0, axios_config_1.registerTokenSupplier)(() => this.getAccessToken());
    }
    static getInstance() {
        if (!AuthService.instance) {
            AuthService.instance = new AuthService();
        }
        return AuthService.instance;
    }
    /**
     * Retrieves the current active access token.
     * If there is no token or it's expired (or close to expiring), it fetches a new one.
     */
    async getAccessToken() {
        const now = Date.now();
        // Refresh token if it doesn't exist, is expired, or is about to expire within 30 seconds
        const isExpired = !this.token || now >= this.tokenExpiryTime - 30 * 1000;
        if (isExpired) {
            if (this.refreshPromise) {
                return this.refreshPromise;
            }
            this.refreshPromise = this.login().finally(() => {
                this.refreshPromise = null;
            });
            return this.refreshPromise;
        }
        return this.token;
    }
    /**
     * Performs the POST /auth call to retrieve a bearer token.
     */
    async login() {
        try {
            // Send both camelCase and snake_case to be fully robust to whatever the endpoint expects
            const payload = {
                clientId: env_config_1.env.CLIENT_ID,
                client_id: env_config_1.env.CLIENT_ID,
                clientSecret: env_config_1.env.CLIENT_SECRET,
                client_secret: env_config_1.env.CLIENT_SECRET,
                accessCode: env_config_1.env.ACCESS_CODE,
                access_code: env_config_1.env.ACCESS_CODE,
                email: env_config_1.env.EMAIL,
                name: env_config_1.env.NAME,
                rollNumber: env_config_1.env.ROLL_NUMBER,
                roll_number: env_config_1.env.ROLL_NUMBER,
            };
            const response = await axios_config_1.publicClient.post(constants_1.API_ENDPOINTS.AUTH, payload);
            const data = response.data;
            const token = data.token || data.accessToken || data.access_token;
            if (!token) {
                throw new Error('Authentication Response missing token field.');
            }
            // Default to 1 hour (3600 seconds) if expiresIn is not provided
            const expiresInSeconds = data.expiresIn || data.expires_in || 3600;
            this.token = token;
            this.tokenExpiryTime = Date.now() + expiresInSeconds * 1000;
            return this.token;
        }
        catch (error) {
            const err = error;
            const errorMsg = err.response?.data?.message || err.message;
            throw new Error(`Authentication Failed: ${errorMsg}`);
        }
    }
    /**
     * Manual token reset (useful for logout or testing)
     */
    clearToken() {
        this.token = null;
        this.tokenExpiryTime = 0;
    }
}
exports.AuthService = AuthService;
exports.authService = AuthService.getInstance();
exports.default = exports.authService;
