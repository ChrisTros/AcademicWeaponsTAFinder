export interface User {
    id: string;
    name: string;
    email: string;
    role: string;
}

export interface Course {
    id: string;
    code: string;
    name: string;
}

// The nested shape returned by the existing Prisma GET route
export interface OfficeHourRecord {
    id: number;
    day: string;
    startTime: string;
    endTime: string;
    location: string;
    virtualLink: string | null;
    status: "active" | "canceled";
    taId: number;
    courseId: number;
    ta: {
        name: string;
        email: string;
    };
    course: {
        courseCode: string;
        courseName: string;
    };
    attendanceIntents?: Array<{ studentId: number }>;
}

// The flat shape the frontend will display
export interface OfficeHourSession {
    id: string;
    courseId: string;
    courseCode: string;
    courseName: string;
    taId: string;
    taName: string;
    taEmail: string;
    day: string;
    startTime: string;
    endTime: string;
    timeRange: string;
    location: string;
    virtualLink?: string;
    status: "active" | "canceled";
    attendanceCount: number;
    userHasIntent: boolean;
}
export interface OfficeHourInput {
    courseId: string;
    day: string;
    startTime: string;
    endTime: string;
    location: string;
    virtualLink: string;
}