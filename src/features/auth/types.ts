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
};
