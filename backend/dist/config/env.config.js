"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
exports.validateEnv = validateEnv;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Load environment variables from .env file
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../../.env') });
const requiredEnvVars = [
    'API_BASE_URL',
    'CLIENT_ID',
    'CLIENT_SECRET',
    'ACCESS_CODE',
    'EMAIL',
    'NAME',
    'ROLL_NUMBER',
];
function validateEnv() {
    const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);
    if (missingVars.length > 0) {
        throw new Error(`Configuration Error: Missing required environment variables: ${missingVars.join(', ')}`);
    }
    return {
        PORT: parseInt(process.env.PORT || '3000', 10),
        NODE_ENV: process.env.NODE_ENV || 'development',
        API_BASE_URL: process.env.API_BASE_URL,
        CLIENT_ID: process.env.CLIENT_ID,
        CLIENT_SECRET: process.env.CLIENT_SECRET,
        ACCESS_CODE: process.env.ACCESS_CODE,
        EMAIL: process.env.EMAIL,
        NAME: process.env.NAME,
        ROLL_NUMBER: process.env.ROLL_NUMBER,
    };
}
exports.env = validateEnv();
