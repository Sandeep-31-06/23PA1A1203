export interface AuthCredentials {
    clientId: string;
    clientSecret: string;
    accessCode: string;
    email: string;
    name: string;
    rollNumber: string;
}
export interface AuthResponse {
    token?: string;
    accessToken?: string;
    access_token?: string;
    expiresIn?: number;
    expires_in?: number;
}
