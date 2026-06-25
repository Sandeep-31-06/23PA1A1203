import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

export interface EnvConfig {
  PORT: number;
  NODE_ENV: string;
  API_BASE_URL: string;
  CLIENT_ID: string;
  CLIENT_SECRET: string;
  ACCESS_CODE: string;
  EMAIL: string;
  NAME: string;
  ROLL_NUMBER: string;
}

const requiredEnvVars = [
  'API_BASE_URL',
  'CLIENT_ID',
  'CLIENT_SECRET',
  'ACCESS_CODE',
  'EMAIL',
  'NAME',
  'ROLL_NUMBER',
];

export function validateEnv(): EnvConfig {
  const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

  if (missingVars.length > 0) {
    throw new Error(
      `Configuration Error: Missing required environment variables: ${missingVars.join(', ')}`,
    );
  }

  return {
    PORT: parseInt(process.env.PORT || '3000', 10),
    NODE_ENV: process.env.NODE_ENV || 'development',
    API_BASE_URL: process.env.API_BASE_URL as string,
    CLIENT_ID: process.env.CLIENT_ID as string,
    CLIENT_SECRET: process.env.CLIENT_SECRET as string,
    ACCESS_CODE: process.env.ACCESS_CODE as string,
    EMAIL: process.env.EMAIL as string,
    NAME: process.env.NAME as string,
    ROLL_NUMBER: process.env.ROLL_NUMBER as string,
  };
}

export const env = validateEnv();
