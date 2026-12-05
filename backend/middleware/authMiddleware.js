const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Authentication: requires "Authorization: Bearer <token>", verifies it, and
// sets req.user = { id, role }. The role is re-read from the database so a
// deleted user, or a changed role, takes effect immediately.
const authMiddleware = async (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "No token provided"
        });
    }

    try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select("role");

        if (!user) {
            return res.status(401).json({
                message: "User no longer exists"
            });
        }

        req.user = { id: String(user._id), role: user.role };
        next();

    } catch (error) {
        res.status(401).json({
            message: "Invalid token"
        });
    }
};

// Authorization: allow only the listed roles, e.g. requireRole("admin").
const requireRole = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({
            message: "Forbidden"
        });
    }
    next();
};

module.exports = { authMiddleware, requireRole };
