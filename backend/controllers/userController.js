const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const BusinessRegistration = require("../models/BusinessRegistration");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (user) =>
    jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

// Returns an error message, or null when the input is fine.
const validateName = (name) =>
    typeof name === "string" && name.trim() ? null : "name is required";

const validateEmail = (email) =>
    typeof email === "string" && EMAIL_RE.test(email.trim())
        ? null
        : "A valid email is required";

const validatePassword = (password) =>
    typeof password === "string" && password.length >= 8 && password.length <= 72
        ? null
        : "password must be 8 to 72 characters";

// A user may act on their own account; an admin may act on any account.
const canAccess = (req, id) =>
    req.user.role === "admin" || req.user.id === id;

// Loads :id, or sends the error response and returns null.
const loadUser = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ message: "Invalid user ID" });
        return null;
    }
    if (!canAccess(req, id)) {
        res.status(403).json({ message: "Forbidden" });
        return null;
    }
    const user = await User.findById(id);
    if (!user) {
        res.status(404).json({ message: "User not found" });
        return null;
    }
    return user;
};

// POST /api/users/register
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const problem =
            validateName(name) ||
            validateEmail(email) ||
            validatePassword(password);

        if (problem) {
            return res.status(400).json({ message: problem });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (await User.findOne({ email: normalizedEmail })) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Role is never taken from the request: new accounts are always "user".
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        res.status(201).json({
            message: "User registered successfully",
            user
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST /api/users/login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                message: "email and password are required"
            });
        }

        const user = await User
            .findOne({ email: email.trim().toLowerCase() })
            .select("+password");

        // Same message for an unknown email and a wrong password.
        const isMatch = user
            ? await bcrypt.compare(password, user.password)
            : false;

        if (!user || !isMatch) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        res.json({ token: signToken(user), user });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/users/me
const getMe = async (req, res) => {
    try {
        res.json(await User.findById(req.user.id));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/users  (admin only, enforced in the route)
const listUsers = async (req, res) => {
    try {
        res.json(await User.find().sort({ createdAt: 1 }));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/users/:id  (yourself, or any user as admin)
const getUser = async (req, res) => {
    try {
        const user = await loadUser(req, res);
        if (user) res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /api/users/:id  (yourself, or any user as admin; only admin may set role)
const updateUser = async (req, res) => {
    try {
        const user = await loadUser(req, res);
        if (!user) return;

        const { name, email, password, role } = req.body;

        if (name !== undefined) {
            const problem = validateName(name);
            if (problem) return res.status(400).json({ message: problem });
            user.name = name.trim();
        }

        if (email !== undefined) {
            const problem = validateEmail(email);
            if (problem) return res.status(400).json({ message: problem });

            const normalizedEmail = email.trim().toLowerCase();
            const taken = await User.exists({
                email: normalizedEmail,
                _id: { $ne: user._id }
            });
            if (taken) {
                return res.status(409).json({ message: "Email already in use" });
            }
            user.email = normalizedEmail;
        }

        if (password !== undefined) {
            const problem = validatePassword(password);
            if (problem) return res.status(400).json({ message: problem });
            user.password = await bcrypt.hash(password, 10);
        }

        if (role !== undefined) {
            if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Only an admin can change a role"
                });
            }
            if (!["user", "admin"].includes(role)) {
                return res.status(400).json({
                    message: "role must be 'user' or 'admin'"
                });
            }
            user.role = role;
        }

        await user.save();
        res.json(user);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE /api/users/:id  (yourself, or any user as admin)
// Also removes the user's registrations so nothing is left orphaned.
const deleteUser = async (req, res) => {
    try {
        const user = await loadUser(req, res);
        if (!user) return;

        await user.deleteOne();
        await BusinessRegistration.deleteMany({ owner: user._id });

        res.json({ message: "User deleted" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getMe,
    listUsers,
    getUser,
    updateUser,
    deleteUser
};
