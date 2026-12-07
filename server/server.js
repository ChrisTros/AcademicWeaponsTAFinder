const express = require('express');
const cors = require('cors');
require('dotenv').config();
const prisma = require('./config/prisma');

// Initialize Express and middleware
const app = express();
app.use(express.json());
app.use(cors());
app.use('/api/auth', require('./routes/authRoutes'));

// Fetch office hours with their TA, course, and attendance details for the frontend.
app.get('/api/users', async (_req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, name: true, email: true, role: true },
            orderBy: { name: 'asc' }
        });

        res.json(users.map(user => ({ ...user, id: String(user.id) })));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to retrieve users' });
    }
});

app.get('/api/courses', async (_req, res) => {
    try {
        const courses = await prisma.course.findMany({
            select: { id: true, courseCode: true, courseName: true },
            orderBy: { courseCode: 'asc' }
        });

        res.json(courses.map(course => ({
            id: String(course.id),
            code: course.courseCode,
            name: course.courseName
        })));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to retrieve courses' });
    }
});

// Routes for managing TA office hours
const officeHoursRoutes = require('./routes/officeHoursRoutes');
app.use('/api/office-hours', officeHoursRoutes);

// Routes for managing TA office hours
const officeHoursRoutes = require('./routes/officeHoursRoutes');
app.use('/api/office-hours', officeHoursRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'TA Finder Backend Skeleton is running!' });
});

//Temp Database check endpoint
app.get('/api/test-db', async (req, res) => {
    try {
        const userCount = await prisma.user.count();

        res.status(200).json({
            message: 'Database connection successful!',
            userCount: userCount
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Database connection failed'
        });
    }
});


// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});