import type { SignUpRequest, SignInRequest, User } from "./types";

export async function signUp(data: SignUpRequest): Promise<User> {
    const response = await fetch("/api/v1/auth/signup", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        if (response.status === 409) {
            throw new Error("Username is already taken.");
        }

        if (response.status === 400) {
            throw new Error("Invalid username or password.");
        }

        throw new Error("Failed to create account.");
    }

    return response.json();
}

export async function signIn(data: SignInRequest): Promise<User> {
    const response = await fetch("/api/v1/auth/signin", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        if (response.status == 401) {
            throw new Error("Invalid username or password.");
        }

        if (response.status == 400) {
            throw new Error("Username and password are required.");
        }

        throw new Error("Failed to sign in.");
    }

    return response.json();
}