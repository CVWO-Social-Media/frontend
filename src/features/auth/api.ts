import type { SignUpRequest, User } from "./types";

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