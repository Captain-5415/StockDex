
const express = require("express");
const router = express.Router();

const {
    createVendor,
    getVendors,
    getVendorById,
    updateVendor,
    deleteVendor,
} = require("../controllers/vendorController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All vendor routes require authentication
router.use(protect);

// Read vendors: admin, manager and staff
router.get("/", getVendors);
router.get("/:id", getVendorById);

// Create and update: admin and manager
router.post(
    "/",
    authorizeRoles("admin", "manager"),
    createVendor
);

router.put(
    "/:id",
    authorizeRoles("admin", "manager"),
    updateVendor
);

// Delete: admin only
router.delete(
    "/:id",
    authorizeRoles("admin"),
    deleteVendor
);

module.exports = router;
