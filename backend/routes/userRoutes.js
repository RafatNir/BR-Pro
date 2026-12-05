const express = require("express");

const router = express.Router();

const {
    authMiddleware,
    requireRole
} = require("../middleware/authMiddleware");

const {
    registerUser,
    loginUser,
    getMe,
    listUsers,
    getUser,
    updateUser,
    deleteUser
} = require("../controllers/userController");

// Public
router.post("/register", registerUser);
router.post("/login", loginUser);

// Signed-in users
router.get("/me", authMiddleware, getMe);       // keep above "/:id"
router.get("/:id", authMiddleware, getUser);
router.put("/:id", authMiddleware, updateUser);
router.delete("/:id", authMiddleware, deleteUser);

// Admin only
router.get("/", authMiddleware, requireRole("admin"), listUsers);

module.exports = router;
