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
export declare function validateEnv(): EnvConfig;
export declare const env: EnvConfig;
