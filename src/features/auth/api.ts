import type { SignUpRequest, SignInRequest, User } from "./types";

export async function signUp(data: SignUpRequest): Promise<User> {
    const response = await fetch("/api/v1/auth/sign-up", {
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
    const response = await fetch("/api/v1/auth/sign-in", {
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

export async function signOut(): Promise<void> {
    const response = await fetch("/api/v1/auth/signout", {
        method: "POST",
        credentials: "include",
    });

    if (!response.ok) {
        throw new Error("Failed to sign out.");
    }
}

export async function getCurrentUser(): Promise<User | null> {
    const response = await fetch("/api/v1/auth/me", {
        method: "GET",
        credentials: "include",
    });

    if (response.status === 401) {
        return null;
    }

    if (!response.ok) {
        throw new Error("Failed to fetch current user.");
    }

    return response.json();
}