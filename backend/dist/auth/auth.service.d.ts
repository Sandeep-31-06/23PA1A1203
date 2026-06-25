export declare class AuthService {
    private static instance;
    private token;
    private tokenExpiryTime;
    private refreshPromise;
    private constructor();
    static getInstance(): AuthService;
    /**
     * Retrieves the current active access token.
     * If there is no token or it's expired (or close to expiring), it fetches a new one.
     */
    getAccessToken(): Promise<string>;
    /**
     * Performs the POST /auth call to retrieve a bearer token.
     */
    private login;
    /**
     * Manual token reset (useful for logout or testing)
     */
    clearToken(): void;
}
export declare const authService: AuthService;
export default authService;
