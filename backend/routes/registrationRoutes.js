const express = require("express");

const { authMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

const {
  createRegistration,
  getRegistrations,
  getRegistrationById,
  updateRegistration,
  deleteRegistration,
} = require("../controllers/registrationController");

// Every registration route requires a signed-in user.
router.use(authMiddleware);

router.post("/", createRegistration);
router.get("/", getRegistrations);
router.get("/:id", getRegistrationById);
router.put("/:id", updateRegistration);
router.delete("/:id", deleteRegistration);

module.exports = router;
