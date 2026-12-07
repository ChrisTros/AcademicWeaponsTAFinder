const express = require('express');
const router = express.Router();
const prisma = require('../config/prisma');

const { getOfficeHours } = require('../controllers/officeHoursController');

// GET /api/office-hourse
router.get('/', async (req, res) => {
    try {
        const officeHours = await prisma.officeHour.findMany({
            include: {
                ta: true,
                course: true,
                attendanceIntents: true
            }
        });

        res.status(200).json(officeHours);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve office hours'
        });
    }
});

router.post('/:id/intent', async (req, res) => {
    try {
        const officeHourId = Number(req.params.id);
        const studentId = Number(req.body.studentId);

        if (
            !Number.isInteger(officeHourId) || officeHourId <= 0 ||
            !Number.isInteger(studentId) || studentId <= 0
        ) {
            return res.status(400).json({ message: 'Invalid office-hour or student ID' });
        }

        const student = await prisma.user.findUnique({
            where: { id: studentId }
        });

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        if (student.role.toLowerCase() !== 'student') {
            return res.status(403).json({ message: 'Only student accounts can set attendance intent' });
        }

        const officeHour = await prisma.officeHour.findUnique({
            where: { id: officeHourId },
            select: { status: true }
        });

        if (!officeHour) {
            return res.status(404).json({ message: 'Office hour not found' });
        }

        if (officeHour.status === 'canceled') {
            return res.status(409).json({ message: 'This office hour is canceled' });
        }

        await prisma.attendanceIntent.upsert({
            where: {
                studentId_officeHourId: { studentId, officeHourId }
            },
            create: { studentId, officeHourId },
            update: {}
        });

        res.status(204).end();
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to save attendance intent' });
    }
});

router.delete('/:id/intent', async (req, res) => {
    try {
        const officeHourId = Number(req.params.id);
        const studentId = Number(req.body.studentId);

        if (
            !Number.isInteger(officeHourId) || officeHourId <= 0 ||
            !Number.isInteger(studentId) || studentId <= 0
        ) {
            return res.status(400).json({ message: 'Invalid office-hour or student ID' });
        }

        await prisma.attendanceIntent.deleteMany({
            where: { studentId, officeHourId }
        });

        res.status(204).end();
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to remove attendance intent' });
    }
});

//POST /api/office-hours
//Makes a new office-hour record in db
router.post('/', async (req, res) => {
    try {
        const {
            day,
            startTime,
            endTime,
            location,
            virtualLink,
            taId,
            courseId
        } = req.body;

        // Check required fields
        if (!day || !startTime || !endTime ||
            !location || !Number.isInteger(taId) ||
            !Number.isInteger(courseId)) {
            return res.status(400).json({
                message: 'Missing or invalid required fields'
            });
        }

        //Put new office-hour into db
        const newOfficeHour = await prisma.officeHour.create({
            data: {
                day,
                startTime,
                endTime,
                location,
                virtualLink: virtualLink || null,
                taId,
                courseId
            }
        });

        //return new office-hour
        res.status(201).json(newOfficeHour);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to create office hour'
        });
    }
});

router.patch('/:id', async (req, res) => {
    try {
        const officeHourId = Number(req.params.id);
        const taId = Number(req.body.taId);

        if (
            !Number.isInteger(officeHourId) || officeHourId <= 0 ||
            !Number.isInteger(taId) || taId <= 0
        ) {
            return res.status(400).json({ message: 'Invalid office-hour or TA ID' });
        }

        const existing = await prisma.officeHour.findUnique({
            where: { id: officeHourId },
            select: { taId: true }
        });

        if (!existing) {
            return res.status(404).json({ message: 'Office hour not found' });
        }

        if (existing.taId !== taId) {
            return res.status(403).json({ message: 'You can only change your own office hours' });
        }

        const data = {};

        for (const field of ['day', 'startTime', 'endTime', 'location']) {
            if (req.body[field] !== undefined) {
                if (typeof req.body[field] !== 'string' || !req.body[field].trim()) {
                    return res.status(400).json({ message: `Invalid ${field}` });
                }
                data[field] = req.body[field];
            }
        }

        if (req.body.courseId !== undefined) {
            const courseId = Number(req.body.courseId);
            if (!Number.isInteger(courseId) || courseId <= 0) {
                return res.status(400).json({ message: 'Invalid course ID' });
            }
            data.courseId = courseId;
        }

        if (req.body.virtualLink !== undefined) {
            data.virtualLink = req.body.virtualLink || null;
        }

        if (req.body.status !== undefined) {
            if (!['active', 'canceled'].includes(req.body.status)) {
                return res.status(400).json({ message: 'Invalid status' });
            }
            data.status = req.body.status;
        }

        const updated = await prisma.officeHour.update({
            where: { id: officeHourId },
            data,
            include: {
                ta: true,
                course: true,
                attendanceIntents: true
            }
        });

        res.json(updated);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to update office hour' });
    }
});

// Export to server.js
module.exports = router;