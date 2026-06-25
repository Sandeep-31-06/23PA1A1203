import { AxiosInstance } from 'axios';
export declare const publicClient: AxiosInstance;
export declare const protectedClient: AxiosInstance;
export declare function registerTokenSupplier(supplier: () => Promise<string | null>): void;
