import type { Topic, TopicAdminUser, TopicInput } from "./types";

const base = "/api/v1/admin/topics";

export class AccessError extends Error {}

export function messageOf(error: unknown) {
    return error instanceof Error ? error.message : "Request failed.";
}

async function request(path: string, init: RequestInit = {}) {
    const response = await fetch(base + path, {
        ...init,
        credentials: "include",
        cache: "no-store",
        headers: init.body ? { "Content-Type" : "application/json" } : {}
    });

    if (response.status === 401) {
        throw new AccessError("Please sign in again.");
    }

    if (response.status === 403) {
        throw new AccessError("Super admin access required.");
    }

    if (!response.ok) {
        const message = (await response.text()).trim();
        throw new Error(response.status < 500 && message.length > 0 && message.length < 100
            ? message
            : "Could not complete the request. Please try again."
        );
    }

    return response;
}

export async function listTopics(search: string, signal?: AbortSignal): Promise<Topic[]> {
    const query = search.trim() ? "?search=" + encodeURIComponent(search.trim()) : "";
    const response = await request(query, { signal });
    return response.json();
}

export async function getTopic(id: number, signal?: AbortSignal): Promise<Topic> {
    const response = await request("/" + id, { signal });
    return response.json();
}

export async function createTopic(input: TopicInput): Promise<Topic> {
    const response = await request("", {
        method: "POST",
        body: JSON.stringify(input),
    });
    return response.json();
}

export async function updateTopic(id: number, input: Partial<TopicInput>): Promise<Topic> {
    const response = await request("/" + id, {
        method: "PATCH",
        body: JSON.stringify(input),
    });
    return response.json();
}

export async function deleteTopic(id: number): Promise<void> {
    await request("/" + id, { method: "DELETE" });
}

export async function listTopicAdmins(id: number, signal?: AbortSignal): Promise<TopicAdminUser[]> {
    const response = await request(`/${id}/admins`, { signal });
    return response.json();
}

export async function searchTopicAdminCandidates(
    id: number, search: string, signal?: AbortSignal
): Promise<TopicAdminUser[]> {
    const query = encodeURIComponent(search.trim())
    const response = await request(`/${id}/admin-candidates?search=${query}`, { signal })
    return response.json()
}

export async function assignTopicAdmin(id: number, userId: number): Promise<void> {
    await request(`/${id}/admins/${userId}`, { method: "PUT" })
}

export async function removeTopicAdmin(id: number, userId: number): Promise<void> {
    await request(`/${id}/admins/${userId}`, { method: "DELETE" })
}