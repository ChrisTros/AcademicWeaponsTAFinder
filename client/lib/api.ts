const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export async function apiRequest<T>(
    path: string,
    init: RequestInit = {}
): Promise<T> {
    const headers = new Headers(init.headers);

    if (init.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...init,
        headers,
        cache: "no-store"
    });

    if (response.status === 204) {
        return undefined as T;
    }

    const data = await response.json().catch(() => null) as {
        message?: string;
    } | null;

    if (!response.ok) {
        throw new Error(data?.message ?? `Request failed: ${response.status}`);
    }

    return data as T;
}