
const express = require("express");
const router = express.Router();

const {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
} = require("../controllers/categoryController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All category routes require authentication
router.use(protect);

// Read categories: admin, manager and staff
router.get("/", getCategories);
router.get("/:id", getCategoryById);

// Create, update and delete: admin and manager
router.post(
    "/",
    authorizeRoles("admin", "manager"),
    createCategory
);

router.put(
    "/:id",
    authorizeRoles("admin", "manager"),
    updateCategory
);

// Delete: admin only
router.delete(
    "/:id",
    authorizeRoles("admin"),
    deleteCategory
);

module.exports = router;
