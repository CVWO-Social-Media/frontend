export interface SignUpRequest {
    username: string;
    password: string;
}

export interface SignInRequest {
    username: string;
    password: string;
};

export interface User {
    id: number;
    username: string;
    isSuperAdmin: boolean;
};

export interface AuthState {
    user: User | null;
    status: "idle" | "loading" | "ready" | "error";
}