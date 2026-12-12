
const express = require("express");
const router = express.Router();

const {
    getUsers,
    getUserById,
    approveUser,
    rejectUser,
    updateUserStatus,
    deleteUser,
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All User Management routes require Admin authentication
router.use(protect, authorizeRoles("admin"));

// List and view users
router.get("/", getUsers);
router.get("/:id", getUserById);

// Approve and reject registrations
router.patch("/:id/approve", approveUser);
router.patch("/:id/reject", rejectUser);

// Activate, deactivate or suspend accounts
router.patch("/:id/status", updateUserStatus);

// Permanently delete user
router.delete("/:id", deleteUser);

module.exports = router;
