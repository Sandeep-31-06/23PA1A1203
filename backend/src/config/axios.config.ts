import axios, { AxiosInstance } from 'axios';
import { env } from './env.config';
import { AXIOS_TIMEOUT } from './constants';

// Public client for authentication
export const publicClient: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: AXIOS_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Protected client for depots, vehicles, and logs
export const protectedClient: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: AXIOS_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// A placeholder for the token supplier function to avoid circular dependencies
let tokenSupplier: (() => Promise<string | null>) | null = null;

export function registerTokenSupplier(supplier: () => Promise<string | null>): void {
  tokenSupplier = supplier;
}

// Add a request interceptor to the protected client to automatically attach the token
protectedClient.interceptors.request.use(
  async (config) => {
    if (tokenSupplier) {
      const token = await tokenSupplier();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);
