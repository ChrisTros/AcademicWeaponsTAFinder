"use client";

import { useCallback, useEffect, useState } from "react";
import TAEditorModal from "@/components/TAEditorModal";
import { apiRequest } from "@/lib/api";
import { getCurrentUser } from "@/lib/currentUser";

import type {
    Course,
    OfficeHourInput,
    OfficeHourRecord,
    OfficeHourSession
} from "@/lib/types";

function toSession(record: OfficeHourRecord): OfficeHourSession {
    return {
        id: String(record.id),
        courseId: String(record.courseId),
        courseCode: record.course.courseCode,
        courseName: record.course.courseName,
        taId: String(record.taId),
        taName: record.ta.name,
        taEmail: record.ta.email,
        day: record.day,
        startTime: record.startTime,
        endTime: record.endTime,
        timeRange: `${record.startTime} - ${record.endTime}`,
        location: record.location,
        virtualLink: record.virtualLink ?? undefined,
        status: record.status,
        attendanceCount: record.attendanceIntents?.length ?? 0,
        userHasIntent: false
    };
}

export default function TAPortalPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [mySessions, setMySessions] = useState<OfficeHourSession[]>([]);
    const [editingSession, setEditingSession] = useState<OfficeHourSession | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadData = useCallback(async () => {
        const user = getCurrentUser();

        if (!user || user.role.toLowerCase() !== "ta") {
             await Promise.resolve();
            setError("Sign in using a TA account to open the TA Portal.");
            setLoading(false);
            return;
        }

        try {
            const [databaseCourses, records] = await Promise.all([
                apiRequest<Course[]>("/courses"),
                apiRequest<OfficeHourRecord[]>("/office-hours")
            ]);

            setCourses(databaseCourses);
            setMySessions(
                records
                    .filter((record) => String(record.taId) === user.id)
                    .map(toSession)
            );
            setError("");
        } catch (loadError) {
            setError(loadError instanceof Error ? loadError.message : "Could not load TA office hours.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
    let active = true;

    queueMicrotask(() => {
        if (active) void loadData();
    });

    return () => {
        active = false;
    };
}, [loadData]);

    const handleSave = async (data: OfficeHourInput) => {
        const user = getCurrentUser();
        if (!user) return;

        try {
            const isEditing = editingSession !== null;
            await apiRequest(
                isEditing ? `/office-hours/${editingSession.id}` : "/office-hours",
                {
                    method: isEditing ? "PATCH" : "POST",
                    body: JSON.stringify({
                        ...data,
                        taId: Number(user.id),
                        courseId: Number(data.courseId)
                    })
                }
            );

            setIsModalOpen(false);
            setEditingSession(null);
            await loadData();
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : "Could not save office hours.");
        }
    };

    const handleCancel = async (session: OfficeHourSession) => {
        const user = getCurrentUser();
        if (!user) return;

        try {
            await apiRequest(`/office-hours/${session.id}`, {
                method: "PATCH",
                body: JSON.stringify({
                    taId: Number(user.id),
                    status: "canceled"
                })
            });
            await loadData();
        } catch (cancelError) {
            setError(cancelError instanceof Error ? cancelError.message : "Could not cancel office hours.");
        }
    };

    return (
        <main style={{ maxWidth: 800, margin: "0 auto", padding: "32px 20px", fontFamily: "sans-serif" }}>
            <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ margin: "0 0 6px" }}>TA Portal</h1>
                    <p style={{ margin: 0, color: "#666" }}>Manage office hours saved in the database.</p>
                </div>
                <button onClick={() => { setEditingSession(null); setIsModalOpen(true); }}>
                    + Add Office Hours
                </button>
            </header>

            {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
            {loading && <p>Loading office hours…</p>}

            {!loading && mySessions.length === 0 && !error && (
                <p>No office hours are scheduled for this TA yet.</p>
            )}

            <div style={{ display: "grid", gap: 14 }}>
                {mySessions.map((session) => (
                    <article key={session.id} style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 16 }}>
                        <strong>{session.courseCode}</strong>
                        {session.status === "canceled" && <span> — CANCELED</span>}
                        <p>{session.day} · {session.timeRange} · {session.location}</p>
                        <p>{session.attendanceCount} students planning to attend</p>

                        <button onClick={() => { setEditingSession(session); setIsModalOpen(true); }}>
                            Edit
                        </button>
                        {session.status !== "canceled" && (
                            <button onClick={() => void handleCancel(session)} style={{ marginLeft: 8 }}>
                                Cancel
                            </button>
                        )}
                    </article>
                ))}
            </div>

            {isModalOpen && (
                <TAEditorModal
                    key={editingSession?.id ?? "new"}
                    isOpen={isModalOpen}
                    initialSession={editingSession}
                    courses={courses}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSave}
                />
            )}
        </main>
    );
}