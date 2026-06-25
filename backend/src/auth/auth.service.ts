import { publicClient, registerTokenSupplier } from '../config/axios.config';
import { env } from '../config/env.config';
import { API_ENDPOINTS } from '../config/constants';
import { AuthResponse } from './auth.types';

export class AuthService {
  private static instance: AuthService;
  private token: string | null = null;
  private tokenExpiryTime: number = 0; // Epoch timestamp in ms
  private refreshPromise: Promise<string> | null = null;

  private constructor() {
    // Register the token supplier with Axios config
    registerTokenSupplier(() => this.getAccessToken());
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Retrieves the current active access token.
   * If there is no token or it's expired (or close to expiring), it fetches a new one.
   */
  public async getAccessToken(): Promise<string> {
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

    return this.token as string;
  }

  /**
   * Performs the POST /auth call to retrieve a bearer token.
   */
  private async login(): Promise<string> {
    try {
      // Send both camelCase and snake_case to be fully robust to whatever the endpoint expects
      const payload = {
        clientId: env.CLIENT_ID,
        client_id: env.CLIENT_ID,
        clientSecret: env.CLIENT_SECRET,
        client_secret: env.CLIENT_SECRET,
        accessCode: env.ACCESS_CODE,
        access_code: env.ACCESS_CODE,
        email: env.EMAIL,
        name: env.NAME,
        rollNumber: env.ROLL_NUMBER,
        roll_number: env.ROLL_NUMBER,
      };

      const response = await publicClient.post<AuthResponse>(API_ENDPOINTS.AUTH, payload);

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
    } catch (error) {
      const err = error as Error & { response?: { data?: { message?: string } } };
      const errorMsg = err.response?.data?.message || err.message;
      throw new Error(`Authentication Failed: ${errorMsg}`);
    }
  }

  /**
   * Manual token reset (useful for logout or testing)
   */
  public clearToken(): void {
    this.token = null;
    this.tokenExpiryTime = 0;
  }
}

export const authService = AuthService.getInstance();
export default authService;
