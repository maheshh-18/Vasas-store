const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
require('dotenv').config();

// Strict limiter for login and password/OTP-related routes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Max 5 requests per 15 minutes per IP
    message: "Too many login attempts, please try again later.",
    headers: true,
});

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '7d',
    });
};

// @route   POST /api/auth/register
// @desc    Register a new user
router.post('/register', authLimiter, async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
router.post('/login', authLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (user && user.password && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                role: user.role,
                token: generateToken(user._id),
            });
        } else if (user && !user.password) {
            res.status(401).json({ message: 'This account uses Google sign-in. Please continue with Google.' });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

const buildAuthUserPayload = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    role: user.role,
});

// @route   POST /api/auth/google
// @desc    Google OAuth login/register
router.post('/google', authLimiter, async (req, res) => {
    try {
        const { googleId, email, name, avatar } = req.body;

        if (!process.env.JWT_SECRET) {
            console.error('[auth/google] JWT_SECRET is not set in environment');
            return res.status(500).json({ message: 'Server misconfiguration: JWT secret missing' });
        }

        if (!googleId || !email) {
            console.warn('[auth/google] Missing required fields', { googleId: !!googleId, email: !!email });
            return res.status(400).json({ message: 'googleId and email are required' });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const displayName =
            (name && String(name).trim()) ||
            normalizedEmail.split('@')[0] ||
            'Customer';

        let isNewUser = false;
        let user = await User.findOne({
            $or: [{ email: normalizedEmail }, { googleId: String(googleId) }],
        });

        if (user) {
            let updated = false;
            if (!user.googleId) {
                user.googleId = String(googleId);
                updated = true;
            }
            if (avatar && user.avatar !== avatar) {
                user.avatar = avatar;
                updated = true;
            }
            if (user.name !== displayName && displayName !== 'Customer') {
                user.name = displayName;
                updated = true;
            }
            if (updated) {
                await user.save();
            }
            console.log('[auth/google] Existing user signed in:', user.email);
        } else {
            user = await User.create({
                name: displayName,
                email: normalizedEmail,
                googleId: String(googleId),
                avatar: avatar || undefined,
                role: 'customer',
            });
            isNewUser = true;
            console.log('[auth/google] New user created:', user.email);
        }

        const token = generateToken(user._id);
        const userPayload = buildAuthUserPayload(user);

        res.status(isNewUser ? 201 : 200).json({
            token,
            user: userPayload,
            // Keep flat fields for older clients
            ...userPayload,
        });
    } catch (error) {
        console.error('[auth/google] Error:', error.message);
        console.error(error.stack);
        if (error.code === 11000) {
            return res.status(409).json({ message: 'An account with this email already exists' });
        }
        res.status(500).json({ message: 'Google login failed', error: error.message });
    }
});

// @route   GET /api/auth/me
// @desc    Get current logged in user
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
