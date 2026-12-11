const express = require("express");
const router = express.Router();

const {
    createDispatch,
    getDispatches,
    getDispatchById,
    updateDispatchStatus,
} = require("../controllers/dispatchController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Protect all dispatch routes
router.use(protect);

// Get all dispatches
router.get("/", getDispatches);

// Get dispatch by ID
router.get("/:id", getDispatchById);

// Create a dispatch
router.post(
    "/",
    authorizeRoles("admin", "manager"),
    createDispatch
);

// Update dispatch status
router.patch(
    "/:id/status",
    authorizeRoles("admin", "manager"),
    updateDispatchStatus
);

module.exports = router;