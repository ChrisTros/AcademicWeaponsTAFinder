"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
    const pathname = usePathname();

    if (pathname === "/login") return null;

    return (
        <nav style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "14px 24px",
            borderBottom: "1px solid #e5e7eb",
            backgroundColor: "#fff",
            fontFamily: "sans-serif"
        }}>
            <div style={{ display: "flex", gap: 20 }}>
                <Link href="/dashboard">TA Finder</Link>
                <Link href="/dashboard">Dashboard</Link>
                <Link href="/ta-portal">TA Portal</Link>
            </div>

            <Link href="/login">Change account</Link>
        </nav>
    );
}