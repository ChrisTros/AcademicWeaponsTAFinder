import type { User } from "@/lib/types";

const STORAGE_KEY = "ta-finder-current-user";

export function getCurrentUser(): User | null {
    if (typeof window === "undefined") return null;

    const savedUser = localStorage.getItem(STORAGE_KEY);
    if (!savedUser) return null;

    try {
        return JSON.parse(savedUser) as User;
    } catch {
        return null;
    }
}

export function saveCurrentUser(user: User): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearCurrentUser(): void {
    localStorage.removeItem(STORAGE_KEY);
}