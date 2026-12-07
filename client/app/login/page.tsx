"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { saveCurrentUser } from "@/lib/currentUser";
import type { User } from "@/lib/types";

export default function LoginPage() {
    const router = useRouter();
    const [mode, setMode] = useState<"register" | "login">("register");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);
        setError("");

        try {
            const user = await apiRequest<User>(
                mode === "register" ? "/auth/register" : "/auth/login",
                {
                    method: "POST",
                    body: JSON.stringify(
                        mode === "register"
                            ? { name, email, password }
                            : { email, password }
                    )
                }
            );

            saveCurrentUser(user);
            router.push("/dashboard");
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Could not complete the request."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f9fafb", color: "#171717", fontFamily: "sans-serif", padding: 20 }}>
            <section style={{ background: "#fff", padding: 32, border: "1px solid #e5e7eb", borderRadius: 12, width: "100%", maxWidth: 440 }}>
                <h1 style={{ textAlign: "center" }}>TA Finder</h1>
                <h2>{mode === "register" ? "Create account" : "Sign in"}</h2>

                <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
                    {mode === "register" && (
                        <label>
                            Name
                            <input required value={name} onChange={(event) => setName(event.target.value)} style={fieldStyle} />
                        </label>
                    )}

                    <label>
                        Email
                        <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} style={fieldStyle} />
                    </label>

                    <label>
                        Password
                        <input required type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} style={fieldStyle} />
                    </label>

                    {error && <p role="alert" style={{ color: "#b91c1c", margin: 0 }}>{error}</p>}

                    <button type="submit" disabled={loading} style={submitStyle}>
                        {loading ? "Please wait…" : mode === "register" ? "Create account" : "Sign in"}
                    </button>
                </form>

                <p style={{ textAlign: "center" }}>
                    {mode === "register" ? "Already have an account?" : "Need an account?"}{" "}
                    <button
                        type="button"
                        onClick={() => { setMode(mode === "register" ? "login" : "register"); setError(""); }}
                        style={switchStyle}
                    >
                        {mode === "register" ? "Sign in" : "Create one"}
                    </button>
                </p>
            </section>
        </main>
    );
}

const fieldStyle: React.CSSProperties = {
    display: "block",
    width: "100%",
    padding: 10,
    marginTop: 4,
    boxSizing: "border-box"
};

const submitStyle: React.CSSProperties = {
    padding: 12,
    background: "#1d4ed8",
    color: "#fff",
    border: 0,
    borderRadius: 6,
    cursor: "pointer"
};

const switchStyle: React.CSSProperties = {
    border: 0,
    padding: 0,
    background: "none",
    color: "#1d4ed8",
    cursor: "pointer",
    textDecoration: "underline"
};