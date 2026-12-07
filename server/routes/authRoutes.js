const express = require('express');
const { randomBytes, scryptSync, timingSafeEqual } = require('crypto');
const prisma = require('../config/prisma');

const router = express.Router();

function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}

function verifyPassword(password, savedHash) {
    const [salt, savedKey] = savedHash.split(':');
    if (!salt || !savedKey) return false;

    const savedBuffer = Buffer.from(savedKey, 'hex');
    const enteredBuffer = scryptSync(password, salt, 64);

    return savedBuffer.length === enteredBuffer.length &&
        timingSafeEqual(savedBuffer, enteredBuffer);
}

function publicUser(user) {
    return {
        id: String(user.id),
        name: user.name,
        email: user.email,
        role: user.role
    };
}

router.post('/register', async (req, res) => {
    try {
        const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
        const email = typeof req.body.email === 'string'
            ? req.body.email.trim().toLowerCase()
            : '';
        const password = typeof req.body.password === 'string' ? req.body.password : '';

        if (!name || !email.includes('@') || password.length < 8) {
            return res.status(400).json({
                message: 'Enter a name, valid email, and password of at least 8 characters.'
            });
        }

        let user = await prisma.user.findUnique({ where: { email } });

        if (user) {
            if (user.passwordHash) {
                return res.status(409).json({ message: 'That email already has an account. Sign in instead.' });
            }

            if (user.name.trim().toLowerCase() !== name.toLowerCase()) {
                return res.status(409).json({ message: 'The name does not match the existing account.' });
            }

            user = await prisma.user.update({
                where: { id: user.id },
                data: { passwordHash: hashPassword(password) }
            });
        } else {
            user = await prisma.user.create({
                data: {
                    name,
                    email,
                    passwordHash: hashPassword(password),
                    role: 'student'
                }
            });
        }

        res.status(201).json(publicUser(user));
    } catch (error) {
        console.error('Authentication error:', error.name, error.code ?? '');
        res.status(500).json({ message: 'Could not create the account.' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const email = typeof req.body.email === 'string'
            ? req.body.email.trim().toLowerCase()
            : '';
        const password = typeof req.body.password === 'string' ? req.body.password : '';

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user?.passwordHash || !verifyPassword(password, user.passwordHash)) {
            return res.status(401).json({ message: 'Email or password is incorrect.' });
        }

        res.json(publicUser(user));
    } catch (error) {
        console.error('Authentication error:', error.name, error.code ?? '');
        res.status(500).json({ message: 'Could not sign in.' });
    }
});

module.exports = router;