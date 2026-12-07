"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import type { Course, OfficeHourRecord, OfficeHourSession } from "@/lib/types";
import TADetailsModal from "@/components/TADetailsModal";
import { getCurrentUser } from "@/lib/currentUser";

export default function DashboardPage() {
    // Filter courses to only what the student is enrolled in (US1)
        const [courses, setCourses] = useState<Course[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState("ALL");
    const [sessions, setSessions] = useState<OfficeHourSession[]>([]);
    const [selectedSession, setSelectedSession] = useState<OfficeHourSession | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        let isActive = true;
        const currentUser = getCurrentUser();

        apiRequest<OfficeHourRecord[]>("/office-hours")
            .then((records) => {
                if (!isActive) return;

                const databaseCourses = Array.from(
                    new Map(
                        records.map((record) => {
                            const id = String(record.courseId);
                            return [
                                id,
                                {
                                    id,
                                    code: record.course.courseCode,
                                    name: record.course.courseName
                                }
                            ];
                        })
                    ).values()
                );

                setCourses(databaseCourses);
                setSessions(records.map((record) => ({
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
                    userHasIntent: currentUser !== null &&
                        record.attendanceIntents?.some(
                            (intent) => intent.studentId === Number(currentUser.id)
                         ) === true
                })));
            })
            .catch((error: unknown) => {
                if (isActive) {
                    setLoadError(error instanceof Error ? error.message : "Could not load office hours.");
                }
            })
            .finally(() => {
                if (isActive) setLoading(false);
            });

        return () => {
            isActive = false;
        };
    }, []);

    const visibleSessions = selectedCourseId === "ALL"
        ? sessions
        : sessions.filter((session) => session.courseId === selectedCourseId);

        const handleToggleIntent = async (sessionId: string) => {
        const currentUser = getCurrentUser();
        const session = sessions.find((item) => item.id === sessionId);

        if (!currentUser || !session) {
            setLoadError("Choose a database account before signing up.");
            return;
        }

        setLoadError("");

        try {
            await apiRequest<void>(`/office-hours/${sessionId}/intent`, {
                method: session.userHasIntent ? "DELETE" : "POST",
                body: JSON.stringify({
                    studentId: Number(currentUser.id)
                })
            });

            setSessions((previous) =>
                previous.map((item) => {
                    if (item.id !== sessionId) return item;

                    const nextIntent = !item.userHasIntent;
                    return {
                        ...item,
                        userHasIntent: nextIntent,
                        attendanceCount: nextIntent
                            ? item.attendanceCount + 1
                            : Math.max(0, item.attendanceCount - 1)
                    };
                })
            );
        } catch (error) {
            setLoadError(
                error instanceof Error
                    ? error.message
                    : "Could not update attendance intent."
            );
        }
    };

    const getCourseCode = (courseId: string) =>
        courses.find((course) => course.id === courseId)?.code ?? "Unknown";

    return (
        <main style={{ maxWidth: "800px", margin: "0 auto", padding: "32px 20px", fontFamily: "sans-serif" }}>
            <header style={{ marginBottom: "24px" }}>
                <h1 style={{ margin: "0 0 6px 0" }}>TA Office Hours</h1>
                <p style={{ margin: 0, color: "#666" }}>
                    Browse office hours available in the database.
                </p>
            </header>
            
            {loadError && <p role="alert" style={{ color: "#b91c1c" }}>{loadError}</p>}
            {loading && <p>Loading office hours…</p>}

            {/* Course Filter Pills (US1) */}
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px" }}>
                <button
                    onClick={() => setSelectedCourseId("ALL")}
                    style={{
                        padding: "8px 14px",
                        borderRadius: "20px",
                        border: "1px solid #ccc",
                        cursor: "pointer",
                        backgroundColor: selectedCourseId === "ALL" ? "#111" : "#fff",
                        color: selectedCourseId === "ALL" ? "#fff" : "#111",
                    }}
                >
                    All Enrolled Courses
                </button>

                {courses.map((course) => (
                    <button
                        key={course.id}
                        onClick={() => setSelectedCourseId(course.id)}
                        style={{
                            padding: "8px 14px",
                            borderRadius: "20px",
                            border: "1px solid #ccc",
                            cursor: "pointer",
                            backgroundColor: selectedCourseId === course.id ? "#111" : "#fff",
                            color: selectedCourseId === course.id ? "#fff" : "#111",
                        }}
                    >
                        {course.code}
                    </button>
                ))}
            </div>

            {/* Session List */}
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {visibleSessions.map((session) => {
                    const isCanceled = session.status === "canceled";

                    return (
                        <div
                            key={session.id}
                            style={{
                                border: "1px solid #e5e7eb",
                                borderRadius: "10px",
                                padding: "16px",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                backgroundColor: isCanceled ? "#fef2f2" : "#fff",
                                opacity: isCanceled ? 0.8 : 1,
                            }}
                        >
                            <div>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <span style={{ fontWeight: "bold", fontSize: "14px", color: "#2563eb" }}>
                                        {getCourseCode(session.courseId)}
                                    </span>
                                    {isCanceled && (
                                        <span
                                            style={{
                                                fontSize: "12px",
                                                fontWeight: "bold",
                                                color: "#b91c1c",
                                                backgroundColor: "#fee2e2",
                                                padding: "2px 8px",
                                                borderRadius: "12px",
                                            }}
                                        >
                                            CANCELED
                                        </span>
                                    )}
                                </div>

                                <h3 style={{ margin: "6px 0 4px 0" }}>{session.taName}</h3>
                                <p style={{ margin: 0, fontSize: "14px", color: "#444" }}>
                                    {session.day} • {session.timeRange} • {session.location}
                                </p>
                                <p style={{ margin: "6px 0 0 0", fontSize: "13px", color: "#666" }}>
                                    {session.attendanceCount} student{session.attendanceCount === 1 ? "" : "s"} planning to attend
                                </p>
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "150px" }}>
                                <button
                                    onClick={() => setSelectedSession(session)}
                                    style={{
                                        padding: "8px 12px",
                                        borderRadius: "6px",
                                        border: "1.5px solid #111827",
                                        backgroundColor: "#f9fafb",
                                        color: "#111827",
                                        fontWeight: "bold",
                                        cursor: "pointer",
                                    }}
                                >
                                    View TA Details
                                </button>

                                <button
                                    disabled={isCanceled}
                                    onClick={() => handleToggleIntent(session.id)}
                                    style={{
                                        padding: "8px 12px",
                                        borderRadius: "6px",
                                        border: "none",
                                        cursor: isCanceled ? "not-allowed" : "pointer",
                                        backgroundColor: isCanceled
                                            ? "#d1d5db"
                                            : session.userHasIntent
                                                ? "#dc2626"
                                                : "#16a34a",
                                        color: "#fff",
                                        fontWeight: "bold",
                                    }}
                                >
                                    {isCanceled
                                        ? "Unavailable"
                                        : session.userHasIntent
                                            ? "Remove Intent"
                                            : "Intent to Attend"}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* TA Details Modal (US2) */}
            <TADetailsModal
                session={selectedSession}
                courseCode={selectedSession ? getCourseCode(selectedSession.courseId) : ""}
                onClose={() => setSelectedSession(null)}
            />
        </main>
    );
}