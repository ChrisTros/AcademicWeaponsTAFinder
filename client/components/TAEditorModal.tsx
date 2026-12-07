"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import type { Course, OfficeHourInput, OfficeHourSession } from "@/lib/types";

interface TAEditorModalProps {
    isOpen: boolean;
    initialSession: OfficeHourSession | null;
    courses: Course[];
    onClose: () => void;
    onSave: (data: OfficeHourInput) => void | Promise<void>;
}

export default function TAEditorModal({
    isOpen,
    initialSession,
    courses = [],
    onClose,
    onSave
}: TAEditorModalProps) {
    const [courseId, setCourseId] = useState(initialSession?.courseId ?? courses[0]?.id ?? "");
    const [day, setDay] = useState(initialSession?.day ?? "Monday");
    const [startTime, setStartTime] = useState(initialSession?.startTime ?? "");
    const [endTime, setEndTime] = useState(initialSession?.endTime ?? "");
    const [location, setLocation] = useState(initialSession?.location ?? "");
    const [virtualLink, setVirtualLink] = useState(initialSession?.virtualLink ?? "");

    if (!isOpen) return null;

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        await onSave({ courseId, day, startTime, endTime, location, virtualLink });
    };

    return (
        <div onClick={onClose} style={overlayStyle}>
            <div onClick={(event) => event.stopPropagation()} style={modalStyle}>
                <h2>{initialSession ? "Edit Office Hours" : "Add Office Hours"}</h2>

                {courses.length === 0 ? (
                    <p>Add a course to the database before scheduling office hours.</p>
                ) : (
                    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
                        <label>
                            Course
                            <select required value={courseId} onChange={(event) => setCourseId(event.target.value)} style={fieldStyle}>
                                {courses.map((course) => (
                                    <option key={course.id} value={course.id}>
                                        {course.code} — {course.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Day
                            <select value={day} onChange={(event) => setDay(event.target.value)} style={fieldStyle}>
                                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((weekday) => (
                                    <option key={weekday} value={weekday}>{weekday}</option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Start time
                            <input required type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} style={fieldStyle} />
                        </label>

                        <label>
                            End time
                            <input required type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} style={fieldStyle} />
                        </label>

                        <label>
                            Location
                            <input required value={location} onChange={(event) => setLocation(event.target.value)} style={fieldStyle} />
                        </label>

                        <label>
                            Virtual link (optional)
                            <input type="url" value={virtualLink} onChange={(event) => setVirtualLink(event.target.value)} style={fieldStyle} />
                        </label>

                        <div style={{ display: "flex", gap: 10 }}>
                            <button type="button" onClick={onClose}>Cancel</button>
                            <button type="submit">Save</button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

const overlayStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50
};

const modalStyle: CSSProperties = {
    background: "#fff",
    color: "#111",
    padding: 24,
    borderRadius: 10,
    width: "100%",
    maxWidth: 440
};

const fieldStyle: CSSProperties = {
    display: "block",
    width: "100%",
    padding: 8,
    marginTop: 4,
    boxSizing: "border-box"
};